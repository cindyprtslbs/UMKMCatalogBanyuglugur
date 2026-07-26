'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { Loader2, X, Upload } from 'lucide-react';
import { createUMKM, updateUMKM, type UMKMFormData } from './actions';

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface ImageItem {
  url: string;
  alt: string;
  isCover: boolean;
}

interface UMKMFormProps {
  mode: 'create' | 'edit';
  umkmId?: string;
  categories: { id: string; name: string }[];
  initialData?: {
    ownerName: string;
    businessName: string;
    categoryName: string;
    homeAddress: string;
    rt: string;
    rw: string;
    postalCode: string;
    hamlet: string;
    businessAddress: string;
    ownerPhone: string;
    businessPhone: string;
    statusNote: string;
    shortDescription: string;
    fullDescription: string;
    price: number | null;
    priceUnit: string;
    featured: boolean;
    isActive: boolean;
    tags: string[];
    images: ImageItem[];
  };
}

function normalizePhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

export default function UMKMForm({ mode, umkmId, categories, initialData }: UMKMFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');

  const [ownerName, setOwnerName] = useState(initialData?.ownerName ?? '');
  const [businessName, setBusinessName] = useState(initialData?.businessName ?? '');
  const [categoryName, setCategoryName] = useState(initialData?.categoryName ?? categories[0]?.name ?? '');
  const [homeAddress, setHomeAddress] = useState(initialData?.homeAddress ?? '');
  const [rt, setRt] = useState(initialData?.rt ?? '');
  const [rw, setRw] = useState(initialData?.rw ?? '');
  const [postalCode, setPostalCode] = useState(initialData?.postalCode ?? '');
  const [hamlet, setHamlet] = useState(initialData?.hamlet ?? '');
  const [businessAddress, setBusinessAddress] = useState(initialData?.businessAddress ?? '');
  const [ownerPhone, setOwnerPhone] = useState(initialData?.ownerPhone ?? '');
  const [businessPhone, setBusinessPhone] = useState(initialData?.businessPhone ?? '');
  const [statusNote, setStatusNote] = useState(initialData?.statusNote ?? '');
  const [shortDescription, setShortDescription] = useState(initialData?.shortDescription ?? '');
  const [fullDescription, setFullDescription] = useState(initialData?.fullDescription ?? '');
  const [price, setPrice] = useState(initialData?.price?.toString() ?? '');
  const [priceUnit, setPriceUnit] = useState(initialData?.priceUnit ?? '/ pcs');
  const [featured, setFeatured] = useState(initialData?.featured ?? false);
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [tagsInput, setTagsInput] = useState(initialData?.tags?.join(', ') ?? '');
  const [images, setImages] = useState<ImageItem[]>(initialData?.images ?? []);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setFormError('');

    try {
      const uploaded: ImageItem[] = [];
      for (const file of Array.from(files)) {
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`File "${file.name}" lebih dari 5MB, kompres dulu foto tersebut.`);
        }
        const ext = file.name.split('.').pop();
        const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error } = await supabase.storage.from('umkm-images').upload(path, file);
        if (error) throw error;
        const { data: publicUrlData } = supabase.storage.from('umkm-images').getPublicUrl(path);
        uploaded.push({ url: publicUrlData.publicUrl, alt: businessName || file.name, isCover: false });
      }
      setImages((prev) => {
        const next = [...prev, ...uploaded];
        if (!next.some((img) => img.isCover) && next.length > 0) next[0].isCover = true;
        return next;
      });
    } catch (err) {
      setFormError(err instanceof Error ? `Gagal mengunggah foto: ${err.message}` : 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function removeImage(idx: number) {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (next.length > 0 && !next.some((img) => img.isCover)) next[0].isCover = true;
      return next;
    });
  }

  function setCover(idx: number) {
    setImages((prev) => prev.map((img, i) => ({ ...img, isCover: i === idx })));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');

    if (!ownerName.trim() || !businessName.trim()) {
      setFormError('Nama Perusahaan (pemilik) dan Nama Usaha wajib diisi.');
      return;
    }

    const normalizedOwnerPhone = normalizePhoneInput(ownerPhone);
    const normalizedBusinessPhone = normalizePhoneInput(businessPhone);

    if (ownerPhone.trim() && !/^62\d{8,13}$/.test(normalizedOwnerPhone)) {
      setFormError('Format nomor Telepon (pribadi) tidak valid.');
      return;
    }
    if (businessPhone.trim() && !/^62\d{8,13}$/.test(normalizedBusinessPhone)) {
      setFormError('Format nomor Telp Usaha tidak valid.');
      return;
    }

    let priceNum: number | null = null;
    if (price.trim()) {
      priceNum = Number(price);
      if (Number.isNaN(priceNum) || priceNum < 0) {
        setFormError('Harga harus berupa angka valid, atau kosongkan kalau belum ada.');
        return;
      }
    }

    const payload: UMKMFormData = {
      ownerName: ownerName.trim(),
      businessName: businessName.trim(),
      categoryName,
      homeAddress: homeAddress.trim(),
      rt: rt.trim(),
      rw: rw.trim(),
      postalCode: postalCode.trim(),
      hamlet: hamlet.trim(),
      businessAddress: businessAddress.trim(),
      ownerPhone: normalizedOwnerPhone,
      businessPhone: normalizedBusinessPhone,
      statusNote,
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim(),
      price: priceNum,
      priceUnit: priceUnit.trim() || '/ pcs',
      featured,
      isActive,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      images,
    };

    startTransition(async () => {
      try {
        if (mode === 'create') {
          await createUMKM(payload);
        } else if (umkmId) {
          await updateUMKM(umkmId, payload);
        }
      } catch (err) {
        setFormError(err instanceof Error ? err.message : 'Gagal menyimpan data UMKM.');
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-5 sm:p-6 max-w-2xl">
      {formError && (
        <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded-lg px-3 py-2 mb-4">
          {formError}
        </div>
      )}

      <div className="grid gap-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide -mb-1">Identitas</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Nama Perusahaan (Pemilik) *</label>
            <input
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              required
              className="w-full border border-border rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Nama Usaha *</label>
            <input
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
              className="w-full border border-border rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Kategori/Sektor *</label>
            <select
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="w-full border border-border rounded-xl px-3 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground mt-1">Ditebak otomatis saat import, koreksi di sini kalau kurang tepat.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Status Pendataan</label>
            <select
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              className="w-full border border-border rounded-xl px-3 py-2 text-sm"
            >
              <option value="">Terverifikasi / Data Lama</option>
              <option value="BARU">Baru Terdaftar</option>
              <option value="PERBAIKAN">Data Diperbarui</option>
            </select>
          </div>
        </div>

        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-2 -mb-1">Alamat</p>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Alamat Usaha</label>
          <input
            value={businessAddress}
            onChange={(e) => setBusinessAddress(e.target.value)}
            placeholder="Kp. Krajan RT 03 RW 03 Desa Banyuglugur Kec. Banyuglugur"
            className="w-full border border-border rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Alamat Rumah Pemilik</label>
          <input
            value={homeAddress}
            onChange={(e) => setHomeAddress(e.target.value)}
            placeholder="Kosongkan kalau sama dengan alamat usaha"
            className="w-full border border-border rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">RT</label>
            <input value={rt} onChange={(e) => setRt(e.target.value)} className="w-full border border-border rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">RW</label>
            <input value={rw} onChange={(e) => setRw(e.target.value)} className="w-full border border-border rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Kode Pos</label>
            <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="w-full border border-border rounded-xl px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Dusun/Kampung</label>
          <input
            value={hamlet}
            onChange={(e) => setHamlet(e.target.value)}
            placeholder="Krajan, Pesisir, dst."
            className="w-full border border-border rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-2 -mb-1">Kontak</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Telp Usaha (utama)</label>
            <input
              value={businessPhone}
              onChange={(e) => setBusinessPhone(e.target.value)}
              placeholder="08xxxxxxxxxx atau 62xxxxxxxxxx"
              className="w-full border border-border rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Telepon Pribadi</label>
            <input
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              placeholder="Opsional, cadangan kalau Telp Usaha kosong"
              className="w-full border border-border rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>

        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-2 -mb-1">
          Info Produk/Katalog (opsional -- tidak ada di data pendataan, isi kalau mau)
        </p>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Deskripsi Singkat</label>
          <input
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            maxLength={120}
            className="w-full border border-border rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Deskripsi Lengkap</label>
          <textarea
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            rows={3}
            className="w-full border border-border rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Harga (Rp)</label>
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Kosongkan jika belum ada"
              className="w-full border border-border rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Satuan</label>
            <input value={priceUnit} onChange={(e) => setPriceUnit(e.target.value)} className="w-full border border-border rounded-xl px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Tag (pisahkan dengan koma)</label>
          <input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} className="w-full border border-border rounded-xl px-3 py-2 text-sm" />
        </div>

        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            UMKM unggulan
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            Tampilkan di katalog
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Foto</label>
          <div className="flex flex-wrap gap-3 mb-3">
            {images.map((img, idx) => (
              <div key={img.url} className="relative w-20 h-20 rounded-lg overflow-hidden border border-border group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                {img.isCover && (
                  <span className="absolute top-1 left-1 bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-1 right-1 bg-foreground/70 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100"
                >
                  <X size={12} />
                </button>
                {!img.isCover && (
                  <button
                    type="button"
                    onClick={() => setCover(idx)}
                    className="absolute bottom-0 inset-x-0 bg-foreground/70 text-white text-[10px] py-0.5 opacity-0 group-hover:opacity-100"
                  >
                    Jadikan cover
                  </button>
                )}
              </div>
            ))}
            <label className="w-20 h-20 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center text-muted-foreground cursor-pointer hover:border-primary/50">
              {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
              <span className="text-[10px] mt-1">Unggah</span>
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} disabled={uploading} />
            </label>
          </div>
          <p className="text-xs text-muted-foreground">Maksimal 5MB per foto. Boleh kosong.</p>
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button type="button" onClick={() => router.back()} className="flex-1 border border-border rounded-xl py-2.5 text-sm font-medium">
          Batal
        </button>
        <button
          type="submit"
          disabled={isPending || uploading}
          className="flex-1 bg-primary text-primary-foreground rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {isPending && <Loader2 size={15} className="animate-spin" />}
          {mode === 'create' ? 'Simpan Data' : 'Perbarui Data'}
        </button>
      </div>
    </form>
  );
}
