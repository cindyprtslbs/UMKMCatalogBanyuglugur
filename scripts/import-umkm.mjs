// scripts/import-umkm.mjs
//
// Import massal data UMKM dari file Excel (.xlsx, sheet "Sheet2" sesuai
// format dataset resmi pendataan) ATAU file .csv ke Supabase.
//
// CARA PAKAI:
//   1. Isi .env.local dengan SUPABASE_SERVICE_ROLE_KEY (bukan anon key!)
//   2. Jalankan langsung dari file Excel asli:
//        npm run import-umkm -- "DATA_VERIFIKASI_UMKM.xlsx"
//      atau dari CSV (lihat scripts/template-umkm.csv untuk formatnya):
//        npm run import-umkm -- data-umkm.csv
//   3. Tambahkan --dry-run untuk SIMULASI TANPA MENULIS KE DATABASE
//      (berguna untuk cek dulu hasil tebakan kategori/normalisasi
//      sebelum benar-benar import):
//        npm run import-umkm -- "DATA_VERIFIKASI_UMKM.xlsx" --dry-run
//
// Kolom yang dibaca dari Excel (sheet "Sheet2"), harus persis sama:
//   Nama Perusahaan, Nama Usaha, Alamat, RT, RW, Kode Pos, Telepon,
//   Kecamatan, Desa, Alamat Usaha, Telp Usaha, Keterangan
//
// Yang dilakukan otomatis:
//   - Kategori/sektor ditebak dari kata kunci di "Nama Usaha"
//   - Nomor telepon dinormalisasi ke format 62xxxxxxxxxx (Excel sering
//     membuang angka 0 di depan nomor HP, ini dikoreksi otomatis)
//   - Dusun/kampung diekstrak dari teks "KP. <nama>" di alamat
//   - RT/RW diekstrak dari teks alamat kalau kolom RT/RW kosong

import { createClient } from '@supabase/supabase-js';
import { parse } from 'csv-parse/sync';
import xlsx from 'xlsx';
import { readFileSync } from 'fs';
import { config } from 'dotenv';

config({ path: '.env.local' });

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const filePath = args.find((a) => !a.startsWith('--'));

if (!filePath) {
  console.error('❌ Cara pakai: npm run import-umkm -- nama-file.xlsx [--dry-run]');
  process.exit(1);
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!dryRun && (!SUPABASE_URL || !SERVICE_ROLE_KEY)) {
  console.error('❌ NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum diset di .env.local');
  console.error('   (Tambahkan --dry-run kalau cuma mau simulasi tanpa koneksi Supabase.)');
  process.exit(1);
}

const supabase = dryRun ? null : createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

// ============================================================
// HEURISTIK PENEBAKAN KATEGORI/SEKTOR dari "Nama Usaha"
// ============================================================
const CATEGORY_KEYWORDS = [
  {
    name: 'Kuliner',
    keywords: [
      'warung', 'nasi', 'makan', 'minuman', 'kue', 'kripik', 'kripik', 'krupuk',
      'cemilan', 'camilan', 'snack', 'jajanan', 'pentol', 'sosis', 'jamu', 'rujak',
      'catering', 'gorengan', 'mie ayam', 'bakso', 'es batu', 'es degan', 'es tebu',
      'menjual es', 'masak', 'kopi', 'kedai', 'confection', 'jual es',
    ],
  },
  {
    name: 'Jasa',
    keywords: [
      'jasa', 'bengkel', 'loundry', 'laundry', 'pijet', 'pijat', 'rias',
      'persewaan', 'kost', 'konter', 'outlet', 'pulsa', 'bank sampah',
    ],
  },
  {
    name: 'Kerajinan & Industri Pengolahan',
    keywords: ['konveksi', 'jahit', 'kerajinan', 'produksi', 'anyaman'],
  },
  {
    name: 'Pertanian & Perkebunan',
    keywords: ['tani', 'kebun', 'sawah'],
  },
  {
    name: 'Peternakan',
    keywords: ['ternak', 'budidaya'],
  },
  {
    name: 'Perdagangan',
    keywords: ['toko', 'pedagang', 'jual', 'baju', 'aksesoris', 'jilbab', 'plastik'],
  },
];

function guessCategory(businessName) {
  const lower = (businessName ?? '').toLowerCase();
  for (const group of CATEGORY_KEYWORDS) {
    if (group.keywords.some((kw) => lower.includes(kw))) return group.name;
  }
  return 'Lainnya';
}

// ============================================================
// NORMALISASI NOMOR TELEPON
// Excel sering menyimpan nomor HP sebagai angka, membuang '0' di
// depan (0851... jadi 851...). Ini dikoreksi jadi format 62851...
// ============================================================
function normalizePhone(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const digits = String(raw).replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return `62${digits}`;
}

// ============================================================
// EKSTRAKSI DUSUN/KAMPUNG & RT/RW dari teks alamat
// Contoh: "KP. PESISIR RT 01 RW 05 DESA BANYUGLUGUR KEC. BANYUGLUGUR"
// ============================================================
function extractHamlet(address) {
  if (!address) return null;
  const match = String(address).match(/KP\.?\s*([A-Za-z]+)/i);
  if (!match) return null;
  const raw = match[1].trim();
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

function extractRtRw(address) {
  if (!address) return { rt: null, rw: null };
  const match = String(address).match(/RT\.?\s*(\d+)\s*RW\.?\s*(\d+)/i);
  if (!match) return { rt: null, rw: null };
  return { rt: match[1].padStart(2, '0'), rw: match[2].padStart(2, '0') };
}

// ============================================================
// BACA FILE (.xlsx atau .csv)
// ============================================================
function readRows(path) {
  if (path.toLowerCase().endsWith('.xlsx') || path.toLowerCase().endsWith('.xls')) {
    const workbook = xlsx.readFile(path);
    const sheetName = workbook.SheetNames.includes('Sheet2') ? 'Sheet2' : workbook.SheetNames[0];
    console.log(`📄 Membaca sheet "${sheetName}" dari ${path}`);
    const sheet = workbook.Sheets[sheetName];
    return xlsx.utils.sheet_to_json(sheet, { defval: '' });
  }

  const fileContent = readFileSync(path, 'utf-8');
  return parse(fileContent, { columns: true, skip_empty_lines: true, trim: true });
}

function cleanText(value) {
  if (value === null || value === undefined) return null;
  const str = String(value).trim();
  return str === '' ? null : str;
}

// ============================================================
// TRANSFORMASI 1 BARIS MENTAH -> PAYLOAD UMKM
// ============================================================
function transformRow(row) {
  const businessName = cleanText(row['Nama Usaha']);
  const ownerName = cleanText(row['Nama Perusahaan']);
  const homeAddress = cleanText(row['Alamat']);
  const businessAddress = cleanText(row['Alamat Usaha']) ?? homeAddress;
  const rtRwFromAddress = extractRtRw(businessAddress);

  return {
    ownerName,
    businessName,
    categoryName: guessCategory(businessName),
    homeAddress,
    businessAddress,
    rt: cleanText(row['RT']) ?? rtRwFromAddress.rt,
    rw: cleanText(row['RW']) ?? rtRwFromAddress.rw,
    postalCode: cleanText(row['Kode Pos']),
    hamlet: extractHamlet(businessAddress) ?? extractHamlet(homeAddress),
    district: cleanText(row['Kecamatan']) ?? 'Banyuglugur',
    village: cleanText(row['Desa']) ?? 'Banyuglugur',
    ownerPhone: normalizePhone(row['Telepon']),
    businessPhone: normalizePhone(row['Telp Usaha']),
    statusNote: cleanText(row['Keterangan']),
  };
}

function validateRow(payload, rowNumber) {
  const errors = [];
  if (!payload.ownerName) errors.push('Nama Perusahaan kosong');
  if (!payload.businessName) errors.push('Nama Usaha kosong');
  if (errors.length > 0) return `Baris ${rowNumber}: ${errors.join('; ')}`;
  return null;
}

// ============================================================
// SUPABASE: lookup kategori (sudah di-seed di schema.sql, jadi
// cukup lookup, tidak perlu auto-create)
// ============================================================
const categoryCache = new Map();

async function getCategoryId(name) {
  if (categoryCache.has(name)) return categoryCache.get(name);
  const { data, error } = await supabase.from('categories').select('id').eq('name', name).maybeSingle();
  if (error || !data) throw new Error(`Kategori "${name}" tidak ditemukan di database. Jalankan supabase/schema.sql dulu.`);
  categoryCache.set(name, data.id);
  return data.id;
}

async function insertRow(payload) {
  const categoryId = await getCategoryId(payload.categoryName);

  const { error } = await supabase.from('umkm').insert({
    owner_name: payload.ownerName,
    business_name: payload.businessName,
    category_id: categoryId,
    home_address: payload.homeAddress,
    rt: payload.rt,
    rw: payload.rw,
    postal_code: payload.postalCode,
    hamlet: payload.hamlet,
    district: payload.district,
    village: payload.village,
    business_address: payload.businessAddress,
    owner_phone: payload.ownerPhone,
    business_phone: payload.businessPhone,
    status_note: payload.statusNote,
    is_active: true,
  });

  if (error) throw new Error(error.message);
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  const rawRows = readRows(filePath);
  console.log(`📦 Ditemukan ${rawRows.length} baris data.${dryRun ? ' [MODE DRY-RUN, tidak menulis ke database]' : ''}\n`);

  const categoryTally = {};
  let successCount = 0;
  const failures = [];
  const noPhoneCount = { count: 0 };

  for (let i = 0; i < rawRows.length; i++) {
    const rowNumber = i + 2;
    const payload = transformRow(rawRows[i]);

    const validationError = validateRow(payload, rowNumber);
    if (validationError) {
      failures.push(validationError);
      continue;
    }

    categoryTally[payload.categoryName] = (categoryTally[payload.categoryName] ?? 0) + 1;
    if (!payload.ownerPhone && !payload.businessPhone) noPhoneCount.count++;

    if (dryRun) {
      console.log(
        `✅ Baris ${rowNumber}: "${payload.businessName}" (${payload.ownerName}) -> ${payload.categoryName}` +
          `${payload.hamlet ? ` | Dusun: ${payload.hamlet}` : ''}` +
          `${payload.businessPhone ? ` | Telp: ${payload.businessPhone}` : payload.ownerPhone ? ` | Telp: ${payload.ownerPhone}` : ' | Tanpa telepon'}`
      );
      successCount++;
      continue;
    }

    try {
      await insertRow(payload);
      successCount++;
      console.log(`✅ Baris ${rowNumber}: "${payload.businessName}" berhasil diimpor`);
    } catch (err) {
      failures.push(`Baris ${rowNumber} ("${payload.businessName}"): ${err.message}`);
      console.log(`❌ Baris ${rowNumber}: GAGAL -- ${err.message}`);
    }
  }

  console.log('\n========== RINGKASAN ==========');
  console.log(`✅ Berhasil     : ${successCount}`);
  console.log(`❌ Gagal        : ${failures.length}`);
  console.log(`📵 Tanpa nomor telepon sama sekali: ${noPhoneCount.count}`);
  console.log('\nDistribusi kategori (hasil tebakan otomatis):');
  Object.entries(categoryTally)
    .sort((a, b) => b[1] - a[1])
    .forEach(([name, count]) => console.log(`  - ${name}: ${count}`));

  if (failures.length > 0) {
    console.log('\nDetail kegagalan:');
    failures.forEach((f) => console.log(`  - ${f}`));
  }

  if (dryRun) {
    console.log(
      '\nIni baru simulasi -- tidak ada data yang ditulis ke Supabase. Jalankan ulang tanpa --dry-run kalau hasil di atas sudah sesuai.'
    );
  } else {
    console.log(
      '\nSelesai. Cek hasil kategori tiap UMKM lewat panel admin (/admin) -- koreksi manual kalau ada tebakan yang kurang tepat.'
    );
  }
}

main().catch((err) => {
  console.error('❌ Import dihentikan karena error tak terduga:', err.message);
  process.exit(1);
});
