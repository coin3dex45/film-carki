import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/core/auth/auth';
import { prisma } from '@/core/database/prisma';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    console.log('Upload API çağrıldı');
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      console.log('Yetkisiz erişim');
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
    }

    console.log('Kullanıcı ID:', session.user.id);
    const data = await request.formData();
    const file: File | null = data.get('file') as unknown as File;

    console.log('Dosya:', file?.name);

    if (!file) {
      console.log('Dosya bulunamadı');
      return NextResponse.json({ error: 'Dosya bulunamadı' }, { status: 400 });
    }

    // Dosya boyutu kontrolü (5MB)
    if (file.size > 5 * 1024 * 1024) {
      console.log('Dosya boyutu fazla:', file.size);
      return NextResponse.json({ error: 'Dosya boyutu 5MB\'dan büyük olamaz' }, { status: 400 });
    }

    // Dosya tipi kontrolü
    if (!file.type.startsWith('image/')) {
      console.log('Geçersiz dosya tipi:', file.type);
      return NextResponse.json({ error: 'Sadece resim dosyaları yüklenebilir' }, { status: 400 });
    }

    console.log('Dosya kontrolü geçti, işleniyor...');
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload klasörünü oluştur
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'profile');
    await mkdir(uploadDir, { recursive: true });

    // Dosya adını oluştur
    const fileExtension = file.name.split('.').pop();
    const fileName = `${session.user.id}_profile_${Date.now()}.${fileExtension}`;
    const filePath = path.join(uploadDir, fileName);

    console.log('Dosya kaydediliyor:', filePath);
    // Dosyayı kaydet
    await writeFile(filePath, buffer);

    // Veritabanını güncelle
    const imageUrl = `/uploads/profile/${fileName}`;
    console.log('Veritabanı güncelleniyor:', imageUrl);
    
    await prisma.user.update({
      where: { id: session.user.id },
      data: { avatar: imageUrl }
    });

    console.log('Başarıyla tamamlandı');
    return NextResponse.json({ 
      success: true, 
      imageUrl,
      message: 'Profil fotoğrafı başarıyla yüklendi'
    });

  } catch (error) {
    console.error('Upload hatası:', error);
    return NextResponse.json({ error: 'Dosya yükleme hatası: ' + error }, { status: 500 });
  }
}
