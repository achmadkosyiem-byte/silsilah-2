// server.ts
import express from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";

// src/data/seedData.ts
var ASSET_IMAGES = {
  reunionHall: "/src/assets/images/gallery_reunion_hall_1797989932862.jpg",
  heritageHouse: "/src/assets/images/gallery_heritage_house_1797989932922.jpg",
  oldArchive: "/src/assets/images/gallery_old_archive_1797989932223.jpg",
  weddingTradition: "/src/assets/images/gallery_wedding_tradition_1797989933946.jpg",
  avatarPatriarch: "/src/assets/images/avatar_patriarch_1797989932854.jpg",
  avatarMatriarch: "/src/assets/images/avatar_matriarch_1797989934342.jpg"
};
var SEED_REGIONS = [
  {
    id: "reg-jkt",
    name: "Jakarta Pusat & Jabodetabek",
    province: "DKI Jakarta",
    coordinatorMemberId: "m-13",
    coordinatorName: "dr. Arini Tranggana",
    description: "Mencakup anggota keluarga yang berdomisili di Jakarta, Bogor, Depok, Tangerang, dan Bekasi.",
    meetingSchedule: "Minggu pertama setiap 2 bulan",
    phone: "+62 812-1044-2190"
  },
  {
    id: "reg-bdg",
    name: "Bandung Raya & Priangan",
    province: "Jawa Barat",
    coordinatorMemberId: "m-18",
    coordinatorName: "Raka Tranggana",
    description: "Pusat koordinasi keluarga cabang Jawa Barat sekaligus penghubung garis keluarga Prawira.",
    meetingSchedule: "Sabtu pekan kedua setiap kuartal",
    phone: "+62 813-2280-7741"
  },
  {
    id: "reg-sby",
    name: "Surabaya & Jawa Timur",
    province: "Jawa Timur",
    coordinatorMemberId: "m-21",
    coordinatorName: "Nisa Santoso",
    description: "Meliputi anggota keluarga di Surabaya, Sidoarjo, Malang, dan sekitarnya.",
    meetingSchedule: "Minggu ketiga setiap 3 bulan",
    phone: "+62 811-3192-4508"
  },
  {
    id: "reg-yog",
    name: "Yogyakarta & Jawa Tengah",
    province: "DI Yogyakarta",
    coordinatorMemberId: "m-23",
    coordinatorName: "Galih Tranggana",
    description: "Wilayah asal leluhur Tranggana sekaligus pengurus rumah joglo warisan dan arsip cetak.",
    meetingSchedule: "Setiap malam Jumat Kliwon & Halal Bihalal",
    phone: "+62 818-0412-9930"
  },
  {
    id: "reg-ln",
    name: "Rantau & Luar Negeri",
    province: "Internasional",
    coordinatorMemberId: "m-17",
    coordinatorName: "Tania Tranggana",
    description: "Koordinasi anggota keluarga yang sedang menempuh studi atau bekerja di luar negeri.",
    meetingSchedule: "Pertemuan daring setiap akhir kuartal",
    phone: "+65 8123-4902"
  }
];
var now = "2026-03-15T08:00:00.000Z";
var SEED_MEMBERS = [
  // Generasi 1 — Leluhur Utama (Pihak Sendiri: Tranggana)
  {
    id: "m-01",
    fullName: "H. Soedarmo Tranggana",
    nickname: "Eyang Darmo",
    gender: "L",
    birthYear: 1922,
    birthPlace: "Yogyakarta",
    birthDate: "1922-04-12",
    isAlive: false,
    deathYear: 1998,
    generation: 1,
    lineageSide: "sendiri",
    fatherId: null,
    motherId: null,
    spouseId: "m-02",
    regionId: "reg-yog",
    occupation: "Guru Sekolah Rakyat & Pengelola Arsip Keluarga",
    bio: "Pendiri catatan silsilah pertama keluarga besar Tranggana di buku besar kulit tahun 1962.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Admin Pusat",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-02",
    fullName: "Hj. Soemarti",
    nickname: "Eyang Marti",
    gender: "P",
    birthYear: 1926,
    birthPlace: "Solo",
    birthDate: "1926-08-19",
    isAlive: false,
    deathYear: 2005,
    generation: 1,
    lineageSide: "sendiri",
    fatherId: null,
    motherId: null,
    spouseId: "m-01",
    regionId: "reg-yog",
    occupation: "Pengrajin Batik Tulis & Ibu Rumah Tangga",
    bio: "Dikenal atas ketekunannya merawat rumah warisan Yogyakarta serta mengumpulkan resep keluarga.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Admin Pusat",
    createdAt: now,
    updatedAt: now
  },
  // Generasi 1 — Leluhur Pihak Mertua (Prawira)
  {
    id: "m-101",
    fullName: "H. Wirawan Prawira",
    nickname: "Eyang Wirawan",
    gender: "L",
    birthYear: 1925,
    birthPlace: "Bandung",
    birthDate: "1925-02-05",
    isAlive: false,
    deathYear: 2001,
    generation: 1,
    lineageSide: "mertua",
    fatherId: null,
    motherId: null,
    spouseId: "m-102",
    regionId: "reg-bdg",
    occupation: "Insinyur Sipil Jawatan Kereta Api",
    bio: "Tokoh sesepuh keluarga besar Prawira di Bandung yang menginisiasi silaturahmi tahunan Priangan.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Raka Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-102",
    fullName: "Hj. Aminah Suryani",
    nickname: "Eyang Aminah",
    gender: "P",
    birthYear: 1930,
    birthPlace: "Garut",
    birthDate: "1930-11-24",
    isAlive: true,
    generation: 1,
    lineageSide: "mertua",
    fatherId: null,
    motherId: null,
    spouseId: "m-101",
    regionId: "reg-bdg",
    occupation: "Pensiunan Pendidik",
    bio: "Sesepuh keluarga Prawira yang masih aktif hadir di acara Halal Bihalal Bandung.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Raka Tranggana",
    createdAt: now,
    updatedAt: now
  },
  // Generasi 2 — Pihak Sendiri (Orang Tua & Paman/Bibi)
  {
    id: "m-03",
    fullName: "H. Bambang Tranggana",
    nickname: "Pak Bambang",
    gender: "L",
    birthYear: 1954,
    birthPlace: "Yogyakarta",
    birthDate: "1954-05-14",
    isAlive: true,
    generation: 2,
    lineageSide: "sendiri",
    fatherId: "m-01",
    motherId: "m-02",
    spouseId: "m-04",
    regionId: "reg-jkt",
    occupation: "Pensiunan Arsitek & Ketua Dewan Sepuh",
    phone: "+62 811-1200-5401",
    email: "bambang.tranggana@contoh.id",
    address: "Jl. Cikini Raya No. 42, Menteng, Jakarta Pusat",
    bio: "Anak sulung dari H. Soedarmo dan Hj. Soemarti. Menginisiasi digitalisasi buku silsilah ke platform web.",
    avatarUrl: ASSET_IMAGES.avatarPatriarch,
    verificationStatus: "terverifikasi",
    verifiedBy: "Admin Pusat",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-04",
    fullName: "Hj. Ratna Kusuma",
    nickname: "Bu Ratna",
    gender: "P",
    birthYear: 1957,
    birthPlace: "Semarang",
    birthDate: "1957-09-02",
    isAlive: true,
    generation: 2,
    lineageSide: "menantu",
    fatherId: null,
    motherId: null,
    spouseId: "m-03",
    regionId: "reg-jkt",
    occupation: "Pengelola Yayasan Pendidikan Keluarga",
    phone: "+62 811-1200-5702",
    address: "Jl. Cikini Raya No. 42, Menteng, Jakarta Pusat",
    bio: "Aktif menghimpun dokumentasi foto lama dan menyelenggarakan arisan dwibulanan keluarga Jakarta.",
    avatarUrl: ASSET_IMAGES.avatarMatriarch,
    verificationStatus: "terverifikasi",
    verifiedBy: "Admin Pusat",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-05",
    fullName: "Ir. Hendro Tranggana",
    nickname: "Pak Hendro",
    gender: "L",
    birthYear: 1956,
    birthPlace: "Yogyakarta",
    isAlive: true,
    generation: 2,
    lineageSide: "sendiri",
    fatherId: "m-01",
    motherId: "m-02",
    spouseId: "m-06",
    regionId: "reg-bdg",
    occupation: "Konsultan Teknik Mesin",
    phone: "+62 812-2104-1956",
    bio: "Anak kedua yang menetap di Dago, Bandung sejak tahun 1982.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Raka Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-06",
    fullName: "Dra. Lestari Wibowo",
    nickname: "Bu Tari",
    gender: "P",
    birthYear: 1959,
    birthPlace: "Bandung",
    isAlive: true,
    generation: 2,
    lineageSide: "menantu",
    fatherId: null,
    motherId: null,
    spouseId: "m-05",
    regionId: "reg-bdg",
    occupation: "Dosen Sastra",
    verificationStatus: "terverifikasi",
    verifiedBy: "Raka Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-07",
    fullName: "Hj. Sri Rahayu Tranggana",
    nickname: "Bu Ayu",
    gender: "P",
    birthYear: 1960,
    birthPlace: "Yogyakarta",
    isAlive: true,
    generation: 2,
    lineageSide: "sendiri",
    fatherId: "m-01",
    motherId: "m-02",
    spouseId: "m-08",
    regionId: "reg-sby",
    occupation: "Pengusaha Kuliner Nusantara",
    phone: "+62 812-3011-1960",
    verificationStatus: "terverifikasi",
    verifiedBy: "Nisa Santoso",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-08",
    fullName: "H. Agus Santoso",
    nickname: "Pak Agus",
    gender: "L",
    birthYear: 1958,
    birthPlace: "Surabaya",
    isAlive: true,
    generation: 2,
    lineageSide: "menantu",
    fatherId: null,
    motherId: null,
    spouseId: "m-07",
    regionId: "reg-sby",
    occupation: "Wiraswasta",
    verificationStatus: "terverifikasi",
    verifiedBy: "Nisa Santoso",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-09",
    fullName: "Drs. Djoko Tranggana",
    nickname: "Pak Djoko",
    gender: "L",
    birthYear: 1963,
    birthPlace: "Yogyakarta",
    isAlive: true,
    generation: 2,
    lineageSide: "sendiri",
    fatherId: "m-01",
    motherId: "m-02",
    spouseId: "m-10",
    regionId: "reg-yog",
    occupation: "Kurator Budaya & Penjaga Rumah Warisan",
    phone: "+62 818-0223-1963",
    bio: "Merawat rumah joglo peninggalan Eyang Soedarmo di Kotagede, Yogyakarta.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Galih Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-10",
    fullName: "Siti Aminah",
    nickname: "Bu Minah",
    gender: "P",
    birthYear: 1966,
    birthPlace: "Magelang",
    isAlive: true,
    generation: 2,
    lineageSide: "menantu",
    fatherId: null,
    motherId: null,
    spouseId: "m-09",
    regionId: "reg-yog",
    occupation: "Pengelola Galeri Batik",
    verificationStatus: "terverifikasi",
    verifiedBy: "Galih Tranggana",
    createdAt: now,
    updatedAt: now
  },
  // Generasi 2 — Pihak Mertua (Orang Tua Pasangan Nadia Prawira)
  {
    id: "m-103",
    fullName: "H. Darmawan Prawira",
    nickname: "Pak Darma",
    gender: "L",
    birthYear: 1956,
    birthPlace: "Bandung",
    isAlive: true,
    generation: 2,
    lineageSide: "mertua",
    fatherId: "m-101",
    motherId: "m-102",
    spouseId: "m-104",
    regionId: "reg-bdg",
    occupation: "Pensiunan Dosen Fakultas Teknik",
    phone: "+62 811-2240-1956",
    address: "Jl. Setiabudi No. 18, Bandung",
    bio: "Ayah dari Nadia Prawira dan besan keluarga besar Tranggana cabang Jakarta.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Raka Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-104",
    fullName: "Hj. Yuliana Kartika",
    nickname: "Bu Yuli",
    gender: "P",
    birthYear: 1960,
    birthPlace: "Bogor",
    isAlive: true,
    generation: 2,
    lineageSide: "mertua",
    fatherId: null,
    motherId: null,
    spouseId: "m-103",
    regionId: "reg-bdg",
    occupation: "Dokter Gigi & Pengurus Komunitas",
    phone: "+62 811-2240-1960",
    verificationStatus: "terverifikasi",
    verifiedBy: "Raka Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-105",
    fullName: "Ir. Ridwan Prawira",
    nickname: "Pak Ridwan",
    gender: "L",
    birthYear: 1959,
    birthPlace: "Bandung",
    isAlive: true,
    generation: 2,
    lineageSide: "mertua",
    fatherId: "m-101",
    motherId: "m-102",
    spouseId: null,
    regionId: "reg-jkt",
    occupation: "Konsultan Manajemen",
    verificationStatus: "menunggu",
    createdAt: now,
    updatedAt: now
  },
  // Generasi 3 — Fokus Utama (Dimas & Nadia) beserta saudara kedua belah pihak
  {
    id: "m-13",
    fullName: "dr. Arini Tranggana",
    nickname: "Arini",
    gender: "P",
    birthYear: 1982,
    birthPlace: "Jakarta",
    isAlive: true,
    generation: 3,
    lineageSide: "sendiri",
    fatherId: "m-03",
    motherId: "m-04",
    spouseId: "m-14",
    regionId: "reg-jkt",
    occupation: "Dokter Spesialis Anak",
    phone: "+62 812-1044-2190",
    email: "arini@silsilah.id",
    bio: "Koordinator Wilayah Jakarta Pusat & Jabodetabek. Bertanggung jawab memverifikasi data anggota cabang Jakarta.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Admin Pusat",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-14",
    fullName: "Dr. Reza Mahendra",
    nickname: "Reza",
    gender: "L",
    birthYear: 1980,
    birthPlace: "Medan",
    isAlive: true,
    generation: 3,
    lineageSide: "menantu",
    fatherId: null,
    motherId: null,
    spouseId: "m-13",
    regionId: "reg-jkt",
    occupation: "Peneliti Ekonomi",
    verificationStatus: "terverifikasi",
    verifiedBy: "dr. Arini Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-11",
    fullName: "Dimas Tranggana",
    nickname: "Dimas",
    gender: "L",
    birthYear: 1985,
    birthPlace: "Jakarta",
    birthDate: "1985-07-21",
    isAlive: true,
    generation: 3,
    lineageSide: "sendiri",
    fatherId: "m-03",
    motherId: "m-04",
    spouseId: "m-12",
    regionId: "reg-jkt",
    occupation: "Arsitek Sistem & Administrator Silsilah",
    phone: "+62 811-9880-1985",
    email: "admin@silsilah.id",
    address: "Jl. Kemang Timur No. 14, Jakarta Selatan",
    bio: "Pengelola utama platform web silsilah dua arah yang menyatukan arsip keluarga Tranggana dan Prawira.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Admin Pusat",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-12",
    fullName: "Nadia Prawira",
    nickname: "Nadia",
    gender: "P",
    birthYear: 1987,
    birthPlace: "Bandung",
    birthDate: "1987-03-10",
    isAlive: true,
    generation: 3,
    lineageSide: "mertua",
    fatherId: "m-103",
    motherId: "m-104",
    spouseId: "m-11",
    regionId: "reg-jkt",
    occupation: "Desainer Komunikasi Visual",
    phone: "+62 812-9880-1987",
    email: "nadia.prawira@contoh.id",
    bio: "Putri kedua H. Darmawan Prawira. Mengkurasi galeri foto dan buku kenangan digital keluarga.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Admin Pusat",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-106",
    fullName: "Fajar Prawira",
    nickname: "Fajar",
    gender: "L",
    birthYear: 1984,
    birthPlace: "Bandung",
    isAlive: true,
    generation: 3,
    lineageSide: "mertua",
    fatherId: "m-103",
    motherId: "m-104",
    spouseId: null,
    regionId: "reg-bdg",
    occupation: "Pengusaha Kopi Specialty",
    verificationStatus: "terverifikasi",
    verifiedBy: "Raka Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-15",
    fullName: "Bima Tranggana",
    nickname: "Bima",
    gender: "L",
    birthYear: 1989,
    birthPlace: "Jakarta",
    isAlive: true,
    generation: 3,
    lineageSide: "sendiri",
    fatherId: "m-03",
    motherId: "m-04",
    spouseId: "m-16",
    regionId: "reg-sby",
    occupation: "Manajer Operasional Pelabuhan",
    phone: "+62 813-4421-1989",
    verificationStatus: "terverifikasi",
    verifiedBy: "Nisa Santoso",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-16",
    fullName: "Kirana Putri",
    nickname: "Kirana",
    gender: "P",
    birthYear: 1991,
    birthPlace: "Surabaya",
    isAlive: true,
    generation: 3,
    lineageSide: "menantu",
    fatherId: null,
    motherId: null,
    spouseId: "m-15",
    regionId: "reg-sby",
    occupation: "Akuntan Publik",
    verificationStatus: "terverifikasi",
    verifiedBy: "Nisa Santoso",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-17",
    fullName: "Tania Tranggana",
    nickname: "Tania",
    gender: "P",
    birthYear: 1992,
    birthPlace: "Jakarta",
    isAlive: true,
    generation: 3,
    lineageSide: "sendiri",
    fatherId: "m-03",
    motherId: "m-04",
    spouseId: null,
    regionId: "reg-ln",
    occupation: "Arsitek Lansekap",
    phone: "+65 8123-4902",
    bio: "Koordinator cabang luar negeri, berdomisili di Singapura.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Admin Pusat",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-18",
    fullName: "Raka Tranggana",
    nickname: "Raka",
    gender: "L",
    birthYear: 1984,
    birthPlace: "Bandung",
    isAlive: true,
    generation: 3,
    lineageSide: "sendiri",
    fatherId: "m-05",
    motherId: "m-06",
    spouseId: "m-19",
    regionId: "reg-bdg",
    occupation: "Notaris & PPAT",
    phone: "+62 813-2280-7741",
    email: "raka@silsilah.id",
    bio: "Koordinator Wilayah Bandung Raya & Priangan sekaligus Bendahara Pengurus Pusat.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Admin Pusat",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-19",
    fullName: "Salsa Permata",
    nickname: "Salsa",
    gender: "P",
    birthYear: 1986,
    birthPlace: "Bandung",
    isAlive: true,
    generation: 3,
    lineageSide: "menantu",
    fatherId: null,
    motherId: null,
    spouseId: "m-18",
    regionId: "reg-bdg",
    occupation: "Apoteker",
    verificationStatus: "terverifikasi",
    verifiedBy: "Raka Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-20",
    fullName: "Bayu Tranggana",
    nickname: "Bayu",
    gender: "L",
    birthYear: 1988,
    birthPlace: "Bandung",
    isAlive: true,
    generation: 3,
    lineageSide: "sendiri",
    fatherId: "m-05",
    motherId: "m-06",
    spouseId: null,
    regionId: "reg-bdg",
    occupation: "Fotografer Dokumenter",
    verificationStatus: "menunggu",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-21",
    fullName: "Nisa Santoso",
    nickname: "Nisa",
    gender: "P",
    birthYear: 1986,
    birthPlace: "Surabaya",
    isAlive: true,
    generation: 3,
    lineageSide: "sendiri",
    fatherId: "m-07",
    motherId: "m-08",
    spouseId: null,
    regionId: "reg-sby",
    occupation: "Konsultan Keuangan",
    phone: "+62 811-3192-4508",
    email: "nisa@silsilah.id",
    bio: "Koordinator Wilayah Surabaya & Jawa Timur.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Admin Pusat",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-22",
    fullName: "Ilham Santoso",
    nickname: "Ilham",
    gender: "L",
    birthYear: 1990,
    birthPlace: "Surabaya",
    isAlive: true,
    generation: 3,
    lineageSide: "sendiri",
    fatherId: "m-07",
    motherId: "m-08",
    spouseId: null,
    regionId: "reg-sby",
    occupation: "Insinyur Energi Terbarukan",
    verificationStatus: "perlu_revisi",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-23",
    fullName: "Galih Tranggana",
    nickname: "Galih",
    gender: "L",
    birthYear: 1991,
    birthPlace: "Yogyakarta",
    isAlive: true,
    generation: 3,
    lineageSide: "sendiri",
    fatherId: "m-09",
    motherId: "m-10",
    spouseId: null,
    regionId: "reg-yog",
    occupation: "Pengelola Museum & Arsiparis",
    phone: "+62 818-0412-9930",
    bio: "Koordinator Wilayah Yogyakarta & Jawa Tengah.",
    verificationStatus: "terverifikasi",
    verifiedBy: "Admin Pusat",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-24",
    fullName: "Dewi Sekar Tranggana",
    nickname: "Sekar",
    gender: "P",
    birthYear: 1994,
    birthPlace: "Yogyakarta",
    isAlive: true,
    generation: 3,
    lineageSide: "sendiri",
    fatherId: "m-09",
    motherId: "m-10",
    spouseId: null,
    regionId: "reg-yog",
    occupation: "Desainer Tekstil & Batik",
    verificationStatus: "menunggu",
    createdAt: now,
    updatedAt: now
  },
  // Generasi 4 — Cucu / Keturunan
  {
    id: "m-25",
    fullName: "Alya Tranggana",
    nickname: "Alya",
    gender: "P",
    birthYear: 2013,
    birthPlace: "Jakarta",
    isAlive: true,
    generation: 4,
    lineageSide: "sendiri",
    fatherId: "m-11",
    motherId: "m-12",
    spouseId: null,
    regionId: "reg-jkt",
    occupation: "Pelajar SMP",
    verificationStatus: "terverifikasi",
    verifiedBy: "dr. Arini Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-26",
    fullName: "Rafa Tranggana",
    nickname: "Rafa",
    gender: "L",
    birthYear: 2016,
    birthPlace: "Jakarta",
    isAlive: true,
    generation: 4,
    lineageSide: "sendiri",
    fatherId: "m-11",
    motherId: "m-12",
    spouseId: null,
    regionId: "reg-jkt",
    occupation: "Pelajar SD",
    verificationStatus: "terverifikasi",
    verifiedBy: "dr. Arini Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-27",
    fullName: "Zaki Mahendra",
    nickname: "Zaki",
    gender: "L",
    birthYear: 2010,
    birthPlace: "Jakarta",
    isAlive: true,
    generation: 4,
    lineageSide: "sendiri",
    fatherId: "m-14",
    motherId: "m-13",
    spouseId: null,
    regionId: "reg-jkt",
    occupation: "Pelajar SMA",
    verificationStatus: "terverifikasi",
    verifiedBy: "dr. Arini Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-28",
    fullName: "Kyla Mahendra",
    nickname: "Kyla",
    gender: "P",
    birthYear: 2014,
    birthPlace: "Jakarta",
    isAlive: true,
    generation: 4,
    lineageSide: "sendiri",
    fatherId: "m-14",
    motherId: "m-13",
    spouseId: null,
    regionId: "reg-jkt",
    occupation: "Pelajar SD",
    verificationStatus: "terverifikasi",
    verifiedBy: "dr. Arini Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-29",
    fullName: "Keno Tranggana",
    nickname: "Keno",
    gender: "L",
    birthYear: 2018,
    birthPlace: "Surabaya",
    isAlive: true,
    generation: 4,
    lineageSide: "sendiri",
    fatherId: "m-15",
    motherId: "m-16",
    spouseId: null,
    regionId: "reg-sby",
    occupation: "Pelajar SD",
    verificationStatus: "menunggu",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-30",
    fullName: "Laras Tranggana",
    nickname: "Laras",
    gender: "P",
    birthYear: 2015,
    birthPlace: "Bandung",
    isAlive: true,
    generation: 4,
    lineageSide: "sendiri",
    fatherId: "m-18",
    motherId: "m-19",
    spouseId: null,
    regionId: "reg-bdg",
    occupation: "Pelajar SD",
    verificationStatus: "terverifikasi",
    verifiedBy: "Raka Tranggana",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "m-31",
    fullName: "Naufal Tranggana",
    nickname: "Naufal",
    gender: "L",
    birthYear: 2019,
    birthPlace: "Bandung",
    isAlive: true,
    generation: 4,
    lineageSide: "sendiri",
    fatherId: "m-18",
    motherId: "m-19",
    spouseId: null,
    regionId: "reg-bdg",
    occupation: "Pelajar TK",
    verificationStatus: "terverifikasi",
    verifiedBy: "Raka Tranggana",
    createdAt: now,
    updatedAt: now
  }
];
var SEED_COMMITTEE = [
  {
    id: "com-01",
    position: "Ketua Dewan Sepuh",
    division: "Dewan Sepuh",
    memberId: "m-03",
    memberName: "H. Bambang Tranggana",
    period: "2025\u20132029",
    responsibilities: "Memberi arahan adat, menjaga keutuhan silsilah, dan memimpin musyawarah keluarga besar.",
    phone: "+62 811-1200-5401"
  },
  {
    id: "com-02",
    position: "Ketua Umum & Admin Pusat",
    division: "Pengurus Pusat",
    memberId: "m-11",
    memberName: "Dimas Tranggana",
    period: "2025\u20132029",
    responsibilities: "Mengelola operasional aplikasi silsilah, manajemen akun koordinator, dan pelaporan tahunan.",
    phone: "+62 811-9880-1985"
  },
  {
    id: "com-03",
    position: "Sekretaris & Kurator Arsip",
    division: "Pengurus Pusat",
    memberId: "m-12",
    memberName: "Nadia Prawira",
    period: "2025\u20132029",
    responsibilities: "Menyimpan dokumentasi resmi, notulensi rapat keluarga, dan verifikasi foto arsip galeri.",
    phone: "+62 812-9880-1987"
  },
  {
    id: "com-04",
    position: "Bendahara & Koordinator Bandung",
    division: "Koordinator Wilayah",
    memberId: "m-18",
    memberName: "Raka Tranggana",
    regionId: "reg-bdg",
    period: "2025\u20132029",
    responsibilities: "Mengelola kas reuni keluarga serta memverifikasi data anggota wilayah Bandung Raya & Priangan.",
    phone: "+62 813-2280-7741"
  },
  {
    id: "com-05",
    position: "Koordinator Jakarta & Jabodetabek",
    division: "Koordinator Wilayah",
    memberId: "m-13",
    memberName: "dr. Arini Tranggana",
    regionId: "reg-jkt",
    period: "2025\u20132029",
    responsibilities: "Mendata, memverifikasi, dan mengoordinasi kegiatan silaturahmi cabang Jakarta Pusat & sekitarnya.",
    phone: "+62 812-1044-2190"
  },
  {
    id: "com-06",
    position: "Koordinator Surabaya & Jatim",
    division: "Koordinator Wilayah",
    memberId: "m-21",
    memberName: "Nisa Santoso",
    regionId: "reg-sby",
    period: "2025\u20132029",
    responsibilities: "Memantau pertumbuhan anggota cabang Jawa Timur serta mengoordinasikan arisan regional.",
    phone: "+62 811-3192-4508"
  },
  {
    id: "com-07",
    position: "Koordinator Yogyakarta & Jateng",
    division: "Koordinator Wilayah",
    memberId: "m-23",
    memberName: "Galih Tranggana",
    regionId: "reg-yog",
    period: "2025\u20132029",
    responsibilities: "Mengelola arsip fisik rumah warisan Kotagede dan kegiatan doa bersama leluhur.",
    phone: "+62 818-0412-9930"
  },
  {
    id: "com-08",
    position: "Koordinator Rantau & Luar Negeri",
    division: "Koordinator Wilayah",
    memberId: "m-17",
    memberName: "Tania Tranggana",
    regionId: "reg-ln",
    period: "2025\u20132029",
    responsibilities: "Menjembatani komunikasi keluarga yang menetap di luar negeri lewat agenda daring.",
    phone: "+65 8123-4902"
  }
];
var SEED_GALLERY = [
  {
    id: "gal-01",
    title: "Reuni Akbar & Halal Bihalal Pendopo Yogyakarta",
    category: "Foto Keluarga",
    year: 2026,
    regionId: "reg-yog",
    uploadedBy: "Nadia Prawira",
    description: "Pertemuan empat generasi keluarga besar Tranggana dan Prawira di pendopo utama Kotagede.",
    imageUrl: ASSET_IMAGES.reunionHall,
    fileType: "image",
    createdAt: "2026-04-08T10:00:00.000Z"
  },
  {
    id: "gal-02",
    title: "Beranda Rumah Warisan Keluarga Kotagede",
    category: "Tempat Bersejarah",
    year: 2025,
    regionId: "reg-yog",
    uploadedBy: "Galih Tranggana",
    description: "Dokumentasi rumah jati peninggalan H. Soedarmo Tranggana yang kini menjadi pusat arsip dan silaturahmi.",
    imageUrl: ASSET_IMAGES.heritageHouse,
    fileType: "image",
    createdAt: "2025-11-12T08:30:00.000Z"
  },
  {
    id: "gal-03",
    title: "Buku Besar Silsilah Edisi Pertama (1962)",
    category: "Dokumen Arsip",
    year: 1962,
    regionId: "reg-yog",
    uploadedBy: "Dimas Tranggana",
    description: "Arsip catatan tangan silsilah dan surat tanah warisan keluarga yang telah didigitalisasi untuk rujukan generasi penerus.",
    imageUrl: ASSET_IMAGES.oldArchive,
    fileType: "document",
    createdAt: "2026-01-20T09:15:00.000Z"
  },
  {
    id: "gal-04",
    title: "Jamuan Malam Syukuran & Penyatuan Dua Keluarga",
    category: "Acara",
    year: 2025,
    regionId: "reg-bdg",
    uploadedBy: "Raka Tranggana",
    description: "Momen kebersamaan lintas generasi saat jamuan syukuran pernikahan dan pertemuan keluarga besar Bandung.",
    imageUrl: ASSET_IMAGES.weddingTradition,
    fileType: "image",
    createdAt: "2025-08-17T19:00:00.000Z"
  }
];
var SEED_EVENTS = [
  {
    id: "evt-01",
    title: "Halal Bihalal Akbar Keluarga Tranggana & Prawira",
    category: "Halal Bihalal",
    date: "2027-03-21",
    time: "09:00 \u2013 14:00 WIB",
    location: "Pendopo Rumah Warisan Kotagede, Yogyakarta",
    regionId: "reg-yog",
    organizer: "Galih Tranggana & Pengurus Pusat",
    description: "Agenda tahunan utama pasca Idulfitri mencakup doa bersama, pembaruan data silsilah generasi ke-4, dan makan siang bersama.",
    rsvpCount: 46,
    maxCapacity: 80
  },
  {
    id: "evt-02",
    title: "Arisan & Silaturahmi Cabang Jakarta",
    category: "Arisan Keluarga",
    date: "2027-01-17",
    time: "10:00 \u2013 13:00 WIB",
    location: "Rumah H. Bambang Tranggana, Menteng",
    regionId: "reg-jkt",
    organizer: "dr. Arini Tranggana",
    description: "Pertemuan dwibulanan anggota keluarga cabang Jabodetabek sekaligus sesi foto bersama cucu.",
    rsvpCount: 19,
    maxCapacity: 30
  },
  {
    id: "evt-03",
    title: "Rapat Koordinasi Verifikasi Data Wilayah",
    category: "Rapat Pengurus",
    date: "2027-01-24",
    time: "19:30 \u2013 21:00 WIB",
    location: "Daring (Tautan Zoom dibagikan koordinator)",
    regionId: "reg-ln",
    organizer: "Dimas Tranggana",
    description: "Evaluasi pembaruan silsilah pihak mertua, verifikasi anggota berstatus menunggu, dan persiapan migrasi server aaPanel.",
    rsvpCount: 8,
    maxCapacity: 15
  },
  {
    id: "evt-04",
    title: "Doa Bersama & Tahlilan Eyang Soedarmo",
    category: "Doa Bersama",
    date: "2027-02-14",
    time: "18:30 \u2013 20:30 WIB",
    location: "Masjid Al-Ikhlas & Rumah Kotagede",
    regionId: "reg-yog",
    organizer: "Drs. Djoko Tranggana",
    description: "Pengajian dan doa bersama memperingati hari wafat pendiri catatan silsilah keluarga besar.",
    rsvpCount: 28,
    maxCapacity: 60
  },
  {
    id: "evt-05",
    title: "Temu Kangen Keluarga Priangan & Bandung",
    category: "Reuni Akbar",
    date: "2027-02-28",
    time: "11:00 \u2013 15:00 WIB",
    location: "Taman Dago Pakar, Bandung",
    regionId: "reg-bdg",
    organizer: "Raka Tranggana",
    description: "Silaturahmi cabang Bandung sekaligus mengundang keluarga besar Prawira untuk penyelarasan arsip besan.",
    rsvpCount: 24,
    maxCapacity: 40
  }
];

// server.ts
dotenv.config();
var PORT = Number(process.env.PORT || (process.env.NODE_ENV === "production" ? 2400 : 3e3));
var DATA_DIR = path.resolve(process.cwd(), process.env.DATA_DIR || "./data");
var DB_FILE = path.join(DATA_DIR, "db.json");
var SESSION_SECRET = process.env.SESSION_SECRET || "silsilah-local-dev-secret-change-in-aapanel-production";
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, stored) {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, key] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}
function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}
function verifyToken(token) {
  try {
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;
    const expected = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}
function createInitialDb() {
  const now2 = (/* @__PURE__ */ new Date()).toISOString();
  return {
    familyName: "Keluarga Besar Tranggana",
    familyMotto: "Menjaga jejak leluhur, mempererat generasi lintas wilayah.",
    regions: SEED_REGIONS,
    members: SEED_MEMBERS,
    committee: SEED_COMMITTEE,
    gallery: SEED_GALLERY,
    events: SEED_EVENTS,
    users: [
      {
        id: "usr-admin",
        name: "Dimas Tranggana",
        email: "admin@silsilah.id",
        role: "admin_pusat",
        memberId: "m-11",
        regionId: "reg-jkt",
        isActive: true,
        passwordHash: hashPassword("Admin123!"),
        createdAt: now2,
        lastLogin: now2
      },
      {
        id: "usr-korwil-jkt",
        name: "dr. Arini Tranggana",
        email: "arini@silsilah.id",
        role: "koordinator_wilayah",
        memberId: "m-13",
        regionId: "reg-jkt",
        isActive: true,
        passwordHash: hashPassword("Korwil123!"),
        createdAt: now2
      },
      {
        id: "usr-korwil-bdg",
        name: "Raka Tranggana",
        email: "raka@silsilah.id",
        role: "koordinator_wilayah",
        memberId: "m-18",
        regionId: "reg-bdg",
        isActive: true,
        passwordHash: hashPassword("Korwil123!"),
        createdAt: now2
      },
      {
        id: "usr-anggota",
        name: "Bima Tranggana",
        email: "anggota@silsilah.id",
        role: "anggota",
        memberId: "m-15",
        regionId: "reg-sby",
        isActive: true,
        passwordHash: hashPassword("Keluarga123!"),
        createdAt: now2
      }
    ],
    passwordResets: [],
    activityLogs: [
      {
        id: "log-1",
        actor: "Dimas Tranggana",
        action: "Mempublikasikan arsip",
        target: "Buku Besar Silsilah Edisi Pertama (1962)",
        timestamp: "2026-04-08T10:20:00.000Z"
      },
      {
        id: "log-2",
        actor: "Raka Tranggana",
        action: "Memverifikasi profil",
        target: "H. Darmawan Prawira (Wilayah Bandung Raya)",
        timestamp: "2026-04-06T14:15:00.000Z"
      },
      {
        id: "log-3",
        actor: "dr. Arini Tranggana",
        action: "Menjadwalkan acara",
        target: "Arisan & Silaturahmi Cabang Jakarta",
        timestamp: "2026-04-02T09:00:00.000Z"
      }
    ]
  };
}
var db;
function loadDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}
function saveDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpFile, DB_FILE);
}
function stripPassword(user) {
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}
function logActivity(actor, action, target) {
  db.activityLogs.unshift({
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1e3)}`,
    actor,
    action,
    target,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  if (db.activityLogs.length > 50) {
    db.activityLogs = db.activityLogs.slice(0, 50);
  }
}
function getAuthUser(req) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return null;
  const token = auth.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = db.users.find((u) => u.id === payload.userId && u.isActive);
  return user ? stripPassword(user) : null;
}
function sqlEscape(value) {
  if (value === null || value === void 0) return "NULL";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  return `'${String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
}
function buildSqlDump() {
  const lines = [
    `-- =================================================================`,
    `-- Basis Data Silsilah Keluarga (MySQL 8 / MariaDB - Siap aaPanel)`,
    `-- Keluarga: ${db.familyName}`,
    `-- Diekspor: ${(/* @__PURE__ */ new Date()).toISOString()}`,
    `-- =================================================================`,
    ``,
    `SET NAMES utf8mb4;`,
    `SET FOREIGN_KEY_CHECKS = 0;`,
    ``,
    `CREATE TABLE IF NOT EXISTS regions (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  name VARCHAR(150) NOT NULL,`,
    `  province VARCHAR(100) NOT NULL,`,
    `  coordinator_member_id VARCHAR(50) NULL,`,
    `  coordinator_name VARCHAR(150) NOT NULL,`,
    `  description TEXT NULL,`,
    `  meeting_schedule VARCHAR(200) NULL,`,
    `  phone VARCHAR(50) NULL,`,
    `  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `CREATE TABLE IF NOT EXISTS members (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  full_name VARCHAR(150) NOT NULL,`,
    `  nickname VARCHAR(80) NOT NULL,`,
    `  gender ENUM('L','P') NOT NULL,`,
    `  birth_year INT NOT NULL,`,
    `  birth_place VARCHAR(120) NULL,`,
    `  birth_date DATE NULL,`,
    `  is_alive TINYINT(1) DEFAULT 1,`,
    `  death_year INT NULL,`,
    `  generation INT NOT NULL DEFAULT 1,`,
    `  lineage_side ENUM('sendiri','mertua','menantu') DEFAULT 'sendiri',`,
    `  father_id VARCHAR(50) NULL,`,
    `  mother_id VARCHAR(50) NULL,`,
    `  spouse_id VARCHAR(50) NULL,`,
    `  region_id VARCHAR(50) NOT NULL,`,
    `  occupation VARCHAR(150) NULL,`,
    `  phone VARCHAR(50) NULL,`,
    `  email VARCHAR(150) NULL,`,
    `  address TEXT NULL,`,
    `  bio TEXT NULL,`,
    `  verification_status ENUM('terverifikasi','menunggu','perlu_revisi') DEFAULT 'menunggu',`,
    `  verified_by VARCHAR(120) NULL,`,
    `  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`,
    `  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,`,
    `  CONSTRAINT fk_members_father FOREIGN KEY (father_id) REFERENCES members(id) ON DELETE SET NULL,`,
    `  CONSTRAINT fk_members_mother FOREIGN KEY (mother_id) REFERENCES members(id) ON DELETE SET NULL,`,
    `  CONSTRAINT fk_members_spouse FOREIGN KEY (spouse_id) REFERENCES members(id) ON DELETE SET NULL,`,
    `  CONSTRAINT fk_members_region FOREIGN KEY (region_id) REFERENCES regions(id) ON DELETE RESTRICT`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `CREATE TABLE IF NOT EXISTS users (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  name VARCHAR(150) NOT NULL,`,
    `  email VARCHAR(150) NOT NULL UNIQUE,`,
    `  password VARCHAR(255) NOT NULL,`,
    `  role ENUM('admin_pusat','koordinator_wilayah','anggota') DEFAULT 'anggota',`,
    `  region_id VARCHAR(50) NULL,`,
    `  member_id VARCHAR(50) NULL,`,
    `  is_active TINYINT(1) DEFAULT 1,`,
    `  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `CREATE TABLE IF NOT EXISTS committee_members (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  position VARCHAR(150) NOT NULL,`,
    `  division VARCHAR(80) NOT NULL,`,
    `  member_id VARCHAR(50) NOT NULL,`,
    `  member_name VARCHAR(150) NOT NULL,`,
    `  region_id VARCHAR(50) NULL,`,
    `  period VARCHAR(40) NOT NULL,`,
    `  responsibilities TEXT NULL,`,
    `  phone VARCHAR(50) NULL`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `CREATE TABLE IF NOT EXISTS gallery_items (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  title VARCHAR(200) NOT NULL,`,
    `  category VARCHAR(80) NOT NULL,`,
    `  year INT NOT NULL,`,
    `  region_id VARCHAR(50) NOT NULL,`,
    `  uploaded_by VARCHAR(120) NOT NULL,`,
    `  description TEXT NULL,`,
    `  image_url VARCHAR(500) NULL,`,
    `  file_type ENUM('image','document') DEFAULT 'image',`,
    `  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `CREATE TABLE IF NOT EXISTS family_events (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  title VARCHAR(200) NOT NULL,`,
    `  category VARCHAR(80) NOT NULL,`,
    `  event_date DATE NOT NULL,`,
    `  event_time VARCHAR(80) NOT NULL,`,
    `  location VARCHAR(255) NOT NULL,`,
    `  region_id VARCHAR(50) NOT NULL,`,
    `  organizer VARCHAR(150) NOT NULL,`,
    `  description TEXT NULL,`,
    `  rsvp_count INT DEFAULT 0,`,
    `  max_capacity INT NULL`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `-- Data Wilayah`
  ];
  for (const r of db.regions) {
    lines.push(
      `REPLACE INTO regions (id, name, province, coordinator_member_id, coordinator_name, description, meeting_schedule, phone) VALUES (${sqlEscape(r.id)}, ${sqlEscape(r.name)}, ${sqlEscape(r.province)}, ${sqlEscape(r.coordinatorMemberId)}, ${sqlEscape(r.coordinatorName)}, ${sqlEscape(r.description)}, ${sqlEscape(r.meetingSchedule)}, ${sqlEscape(r.phone)});`
    );
  }
  lines.push("", "-- Data Anggota Silsilah");
  for (const m of db.members) {
    lines.push(
      `REPLACE INTO members (id, full_name, nickname, gender, birth_year, birth_place, birth_date, is_alive, death_year, generation, lineage_side, father_id, mother_id, spouse_id, region_id, occupation, phone, email, address, bio, verification_status, verified_by) VALUES (${sqlEscape(m.id)}, ${sqlEscape(m.fullName)}, ${sqlEscape(m.nickname)}, ${sqlEscape(m.gender)}, ${sqlEscape(m.birthYear)}, ${sqlEscape(m.birthPlace)}, ${sqlEscape(m.birthDate || null)}, ${sqlEscape(m.isAlive)}, ${sqlEscape(m.deathYear || null)}, ${sqlEscape(m.generation)}, ${sqlEscape(m.lineageSide)}, ${sqlEscape(m.fatherId)}, ${sqlEscape(m.motherId)}, ${sqlEscape(m.spouseId)}, ${sqlEscape(m.regionId)}, ${sqlEscape(m.occupation || null)}, ${sqlEscape(m.phone || null)}, ${sqlEscape(m.email || null)}, ${sqlEscape(m.address || null)}, ${sqlEscape(m.bio || null)}, ${sqlEscape(m.verificationStatus)}, ${sqlEscape(m.verifiedBy || null)});`
    );
  }
  lines.push("", "-- Data Pengurus & Koordinator Wilayah");
  for (const c of db.committee) {
    lines.push(
      `REPLACE INTO committee_members (id, position, division, member_id, member_name, region_id, period, responsibilities, phone) VALUES (${sqlEscape(c.id)}, ${sqlEscape(c.position)}, ${sqlEscape(c.division)}, ${sqlEscape(c.memberId)}, ${sqlEscape(c.memberName)}, ${sqlEscape(c.regionId || null)}, ${sqlEscape(c.period)}, ${sqlEscape(c.responsibilities)}, ${sqlEscape(c.phone || null)});`
    );
  }
  lines.push("", "-- Data Galeri Keluarga");
  for (const g of db.gallery) {
    lines.push(
      `REPLACE INTO gallery_items (id, title, category, year, region_id, uploaded_by, description, image_url, file_type) VALUES (${sqlEscape(g.id)}, ${sqlEscape(g.title)}, ${sqlEscape(g.category)}, ${sqlEscape(g.year)}, ${sqlEscape(g.regionId)}, ${sqlEscape(g.uploadedBy)}, ${sqlEscape(g.description)}, ${sqlEscape(g.imageUrl || null)}, ${sqlEscape(g.fileType)});`
    );
  }
  lines.push("", "-- Data Kalender Acara Keluarga");
  for (const e of db.events) {
    lines.push(
      `REPLACE INTO family_events (id, title, category, event_date, event_time, location, region_id, organizer, description, rsvp_count, max_capacity) VALUES (${sqlEscape(e.id)}, ${sqlEscape(e.title)}, ${sqlEscape(e.category)}, ${sqlEscape(e.date)}, ${sqlEscape(e.time)}, ${sqlEscape(e.location)}, ${sqlEscape(e.regionId)}, ${sqlEscape(e.organizer)}, ${sqlEscape(e.description)}, ${sqlEscape(e.rsvpCount)}, ${sqlEscape(e.maxCapacity || null)});`
    );
  }
  lines.push("", "SET FOREIGN_KEY_CHECKS = 1;", "");
  return lines.join("\n");
}
async function startServer() {
  db = loadDb();
  const app = express();
  app.use(express.json({ limit: "10mb" }));
  app.get("/api/bootstrap", (req, res) => {
    const authUser = getAuthUser(req);
    res.json({
      familyName: db.familyName,
      familyMotto: db.familyMotto,
      regions: db.regions,
      members: db.members,
      committee: db.committee,
      gallery: db.gallery,
      events: db.events,
      activityLogs: db.activityLogs,
      users: db.users.map(stripPassword),
      currentUser: authUser
    });
  });
  app.put("/api/settings", (req, res) => {
    const authUser = getAuthUser(req);
    if (authUser && authUser.role !== "admin_pusat") {
      return res.status(403).json({ error: "Hanya Admin Pusat yang dapat mengubah profil keluarga." });
    }
    const { familyName, familyMotto } = req.body || {};
    if (typeof familyName === "string" && familyName.trim()) {
      db.familyName = familyName.trim().slice(0, 120);
    }
    if (typeof familyMotto === "string") {
      db.familyMotto = familyMotto.trim().slice(0, 240);
    }
    saveDb();
    res.json({ familyName: db.familyName, familyMotto: db.familyMotto });
  });
  app.post("/api/auth/login", (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: "Email atau kata sandi tidak sesuai." });
    }
    if (!user.isActive) {
      return res.status(403).json({ error: "Akun sedang dinonaktifkan oleh Admin Pusat." });
    }
    user.lastLogin = (/* @__PURE__ */ new Date()).toISOString();
    saveDb();
    const token = signToken({ userId: user.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1e3 });
    res.json({ user: stripPassword(user), token });
  });
  app.post("/api/auth/request-reset", (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      return res.status(404).json({ error: "Email akun keluarga tidak ditemukan." });
    }
    const code = String(Math.floor(1e5 + Math.random() * 9e5));
    db.passwordResets.push({
      id: `rst-${Date.now()}`,
      userId: user.id,
      email: user.email,
      code,
      expiresAt: Date.now() + 30 * 60 * 1e3,
      used: false
    });
    logActivity("Sistem Pemulihan", "Membuat kode reset kata sandi untuk", user.name);
    saveDb();
    res.json({
      message: "Kode pemulihan berhasil dibuat. Gunakan kode ini untuk mengatur ulang kata sandi.",
      recoveryCode: code,
      expiresInMinutes: 30
    });
  });
  app.post("/api/auth/confirm-reset", (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const code = String(req.body?.code || "").trim();
    const newPassword = String(req.body?.newPassword || "");
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "Kata sandi baru minimal 6 karakter." });
    }
    const resetEntry = db.passwordResets.slice().reverse().find((r) => r.email.toLowerCase() === email && r.code === code && !r.used);
    if (!resetEntry || resetEntry.expiresAt < Date.now()) {
      return res.status(400).json({ error: "Kode pemulihan tidak valid atau sudah kedaluwarsa." });
    }
    const user = db.users.find((u) => u.id === resetEntry.userId);
    if (!user) {
      return res.status(404).json({ error: "Akun tidak ditemukan." });
    }
    user.passwordHash = hashPassword(newPassword);
    resetEntry.used = true;
    logActivity(user.name, "Mengatur ulang kata sandi akun", user.email);
    saveDb();
    res.json({ message: "Kata sandi berhasil diperbarui. Silakan masuk dengan sandi baru." });
  });
  app.post("/api/users", (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== "admin_pusat") {
      return res.status(403).json({ error: "Akses ditolak. Hanya Admin Pusat yang dapat menambah akun." });
    }
    const { name, email, role, regionId, memberId, password } = req.body || {};
    if (!name || !email || !password || String(password).length < 6) {
      return res.status(400).json({ error: "Nama, email, dan kata sandi (min. 6 karakter) wajib diisi." });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return res.status(409).json({ error: "Email sudah terdaftar." });
    }
    const allowedRoles = ["admin_pusat", "koordinator_wilayah", "anggota"];
    const safeRole = allowedRoles.includes(role) ? role : "anggota";
    const newUser = {
      id: `usr-${Date.now()}`,
      name: String(name).trim(),
      email: cleanEmail,
      role: safeRole,
      regionId: regionId || void 0,
      memberId: memberId || void 0,
      isActive: true,
      passwordHash: hashPassword(String(password)),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.users.push(newUser);
    logActivity(authUser.name, "Membuat akun baru", `${newUser.name} (${safeRole})`);
    saveDb();
    res.status(201).json(stripPassword(newUser));
  });
  app.put("/api/users/:id/reset-password", (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== "admin_pusat") {
      return res.status(403).json({ error: "Hanya Admin Pusat yang dapat mereset kata sandi anggota." });
    }
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "Akun tidak ditemukan." });
    const tempPassword = String(req.body?.newPassword || "Keluarga2027!");
    user.passwordHash = hashPassword(tempPassword);
    logActivity(authUser.name, "Mereset kata sandi akun", user.name);
    saveDb();
    res.json({ message: "Kata sandi akun berhasil direset.", temporaryPassword: tempPassword });
  });
  app.patch("/api/users/:id", (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== "admin_pusat") {
      return res.status(403).json({ error: "Hanya Admin Pusat yang dapat mengubah peran akun." });
    }
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "Akun tidak ditemukan." });
    const { role, regionId, isActive } = req.body || {};
    if (role && ["admin_pusat", "koordinator_wilayah", "anggota"].includes(role)) {
      user.role = role;
    }
    if (typeof regionId === "string") user.regionId = regionId || void 0;
    if (typeof isActive === "boolean") user.isActive = isActive;
    logActivity(authUser.name, "Memperbarui hak akses akun", user.name);
    saveDb();
    res.json(stripPassword(user));
  });
  app.post("/api/members", (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ error: "Silakan masuk terlebih dahulu untuk menambah anggota." });
    }
    const body = req.body || {};
    if (!body.fullName || !body.regionId) {
      return res.status(400).json({ error: "Nama lengkap dan wilayah wajib diisi." });
    }
    if (authUser.role === "koordinator_wilayah" && authUser.regionId !== body.regionId) {
      return res.status(403).json({
        error: "Koordinator Wilayah hanya dapat menambah data pada wilayah binaannya sendiri."
      });
    }
    const now2 = (/* @__PURE__ */ new Date()).toISOString();
    const newMember = {
      id: `m-${Date.now()}`,
      fullName: String(body.fullName).trim(),
      nickname: String(body.nickname || body.fullName).trim(),
      gender: body.gender === "P" ? "P" : "L",
      birthYear: Number(body.birthYear) || (/* @__PURE__ */ new Date()).getFullYear(),
      birthPlace: String(body.birthPlace || "").trim(),
      birthDate: body.birthDate || void 0,
      isAlive: body.isAlive !== false,
      deathYear: body.isAlive === false && body.deathYear ? Number(body.deathYear) : void 0,
      generation: Math.max(1, Number(body.generation) || 3),
      lineageSide: ["sendiri", "mertua", "menantu"].includes(body.lineageSide) ? body.lineageSide : "sendiri",
      fatherId: body.fatherId || null,
      motherId: body.motherId || null,
      spouseId: body.spouseId || null,
      regionId: String(body.regionId),
      occupation: body.occupation ? String(body.occupation).trim() : void 0,
      phone: body.phone ? String(body.phone).trim() : void 0,
      email: body.email ? String(body.email).trim() : void 0,
      address: body.address ? String(body.address).trim() : void 0,
      bio: body.bio ? String(body.bio).trim() : void 0,
      verificationStatus: authUser.role === "admin_pusat" || authUser.role === "koordinator_wilayah" ? "terverifikasi" : "menunggu",
      verifiedBy: authUser.role === "admin_pusat" || authUser.role === "koordinator_wilayah" ? authUser.name : void 0,
      createdAt: now2,
      updatedAt: now2
    };
    if (newMember.spouseId) {
      const spouse = db.members.find((m) => m.id === newMember.spouseId);
      if (spouse) spouse.spouseId = newMember.id;
    }
    if (typeof body.linkAsParentOfId === "string" && body.linkAsParentOfId.trim()) {
      const child = db.members.find((m) => m.id === body.linkAsParentOfId.trim());
      if (child) {
        if (newMember.gender === "L") {
          child.fatherId = newMember.id;
        } else {
          child.motherId = newMember.id;
        }
        child.updatedAt = now2;
      }
    }
    db.members.push(newMember);
    logActivity(authUser.name, "Menambahkan anggota baru", newMember.fullName);
    saveDb();
    res.status(201).json(newMember);
  });
  app.put("/api/members/:id", (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ error: "Silakan masuk terlebih dahulu untuk memperbarui profil." });
    }
    const idx = db.members.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Anggota tidak ditemukan." });
    const existing = db.members[idx];
    if (authUser.role === "koordinator_wilayah" && authUser.regionId !== existing.regionId) {
      return res.status(403).json({
        error: "Koordinator Wilayah hanya dapat mengubah anggota dalam wilayah binaannya."
      });
    }
    if (authUser.role === "anggota" && authUser.memberId !== existing.id) {
      return res.status(403).json({
        error: "Peran Anggota hanya dapat mengubah profil pribadinya sendiri."
      });
    }
    const body = req.body || {};
    const updated = {
      ...existing,
      fullName: body.fullName !== void 0 ? String(body.fullName).trim() : existing.fullName,
      nickname: body.nickname !== void 0 ? String(body.nickname).trim() : existing.nickname,
      gender: body.gender === "P" || body.gender === "L" ? body.gender : existing.gender,
      birthYear: body.birthYear !== void 0 ? Number(body.birthYear) : existing.birthYear,
      birthPlace: body.birthPlace !== void 0 ? String(body.birthPlace).trim() : existing.birthPlace,
      birthDate: body.birthDate !== void 0 ? body.birthDate : existing.birthDate,
      isAlive: body.isAlive !== void 0 ? Boolean(body.isAlive) : existing.isAlive,
      deathYear: body.isAlive === false ? Number(body.deathYear || existing.deathYear || (/* @__PURE__ */ new Date()).getFullYear()) : void 0,
      generation: body.generation !== void 0 ? Math.max(1, Number(body.generation)) : existing.generation,
      lineageSide: ["sendiri", "mertua", "menantu"].includes(body.lineageSide) ? body.lineageSide : existing.lineageSide,
      fatherId: body.fatherId !== void 0 ? body.fatherId || null : existing.fatherId,
      motherId: body.motherId !== void 0 ? body.motherId || null : existing.motherId,
      spouseId: body.spouseId !== void 0 ? body.spouseId || null : existing.spouseId,
      regionId: body.regionId !== void 0 ? String(body.regionId) : existing.regionId,
      occupation: body.occupation !== void 0 ? String(body.occupation).trim() : existing.occupation,
      phone: body.phone !== void 0 ? String(body.phone).trim() : existing.phone,
      email: body.email !== void 0 ? String(body.email).trim() : existing.email,
      address: body.address !== void 0 ? String(body.address).trim() : existing.address,
      bio: body.bio !== void 0 ? String(body.bio).trim() : existing.bio,
      verificationStatus: body.verificationStatus && ["terverifikasi", "menunggu", "perlu_revisi"].includes(body.verificationStatus) && (authUser.role === "admin_pusat" || authUser.role === "koordinator_wilayah") ? body.verificationStatus : existing.verificationStatus,
      verifiedBy: body.verificationStatus === "terverifikasi" && (authUser.role === "admin_pusat" || authUser.role === "koordinator_wilayah") ? authUser.name : existing.verifiedBy,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    if (updated.spouseId !== existing.spouseId) {
      if (existing.spouseId) {
        const oldSpouse = db.members.find((m) => m.id === existing.spouseId);
        if (oldSpouse && oldSpouse.spouseId === existing.id) oldSpouse.spouseId = null;
      }
      if (updated.spouseId) {
        const newSpouse = db.members.find((m) => m.id === updated.spouseId);
        if (newSpouse) newSpouse.spouseId = updated.id;
      }
    }
    db.members[idx] = updated;
    logActivity(authUser.name, "Memperbarui data anggota", updated.fullName);
    saveDb();
    res.json(updated);
  });
  app.delete("/api/members/:id", (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== "admin_pusat") {
      return res.status(403).json({ error: "Hanya Admin Pusat yang dapat menghapus data anggota." });
    }
    const target = db.members.find((m) => m.id === req.params.id);
    if (!target) return res.status(404).json({ error: "Anggota tidak ditemukan." });
    db.members = db.members.filter((m) => m.id !== target.id).map((m) => ({
      ...m,
      fatherId: m.fatherId === target.id ? null : m.fatherId,
      motherId: m.motherId === target.id ? null : m.motherId,
      spouseId: m.spouseId === target.id ? null : m.spouseId
    }));
    logActivity(authUser.name, "Menghapus profil anggota", target.fullName);
    saveDb();
    res.json({ deleted: target.id });
  });
  app.post("/api/regions", (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== "admin_pusat") {
      return res.status(403).json({ error: "Hanya Admin Pusat yang dapat menambah wilayah baru." });
    }
    const { name, province, coordinatorMemberId, coordinatorName, description, meetingSchedule, phone } = req.body || {};
    if (!name || !province) {
      return res.status(400).json({ error: "Nama wilayah dan provinsi wajib diisi." });
    }
    const newRegion = {
      id: `reg-${Date.now()}`,
      name: String(name).trim(),
      province: String(province).trim(),
      coordinatorMemberId: coordinatorMemberId || null,
      coordinatorName: String(coordinatorName || "Belum Ditentukan").trim(),
      description: String(description || "").trim(),
      meetingSchedule: String(meetingSchedule || "Menunggu jadwal").trim(),
      phone: String(phone || "").trim()
    };
    db.regions.push(newRegion);
    logActivity(authUser.name, "Menambahkan wilayah baru", newRegion.name);
    saveDb();
    res.status(201).json(newRegion);
  });
  app.post("/api/gallery", (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ error: "Silakan masuk untuk mengunggah foto atau dokumen." });
    }
    const { title, category, year, regionId, description, imageUrl, fileType } = req.body || {};
    if (!title || !category) {
      return res.status(400).json({ error: "Judul dan kategori arsip wajib diisi." });
    }
    const newItem = {
      id: `gal-${Date.now()}`,
      title: String(title).trim(),
      category,
      year: Number(year) || (/* @__PURE__ */ new Date()).getFullYear(),
      regionId: String(regionId || db.regions[0]?.id || "reg-jkt"),
      uploadedBy: authUser.name,
      description: String(description || "").trim(),
      imageUrl: typeof imageUrl === "string" && imageUrl.trim() ? imageUrl.trim() : void 0,
      fileType: fileType === "document" ? "document" : "image",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.gallery.unshift(newItem);
    logActivity(authUser.name, "Menambahkan arsip galeri", newItem.title);
    saveDb();
    res.status(201).json(newItem);
  });
  app.delete("/api/gallery/:id", (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== "admin_pusat" && authUser.role !== "koordinator_wilayah") {
      return res.status(403).json({ error: "Hanya Admin atau Koordinator Wilayah yang dapat menghapus arsip." });
    }
    db.gallery = db.gallery.filter((g) => g.id !== req.params.id);
    saveDb();
    res.json({ deleted: req.params.id });
  });
  app.post("/api/events", (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ error: "Silakan masuk untuk menambah agenda keluarga." });
    }
    const { title, category, date, time, location, regionId, description, maxCapacity } = req.body || {};
    if (!title || !date || !location) {
      return res.status(400).json({ error: "Judul acara, tanggal, dan lokasi wajib diisi." });
    }
    const newEvent = {
      id: `evt-${Date.now()}`,
      title: String(title).trim(),
      category: category || "Reuni Akbar",
      date: String(date),
      time: String(time || "09:00 \u2013 Selesai"),
      location: String(location).trim(),
      regionId: String(regionId || db.regions[0]?.id || "reg-jkt"),
      organizer: authUser.name,
      description: String(description || "").trim(),
      rsvpCount: 1,
      maxCapacity: maxCapacity ? Number(maxCapacity) : void 0
    };
    db.events.unshift(newEvent);
    logActivity(authUser.name, "Membuat agenda baru", newEvent.title);
    saveDb();
    res.status(201).json(newEvent);
  });
  app.post("/api/events/:id/rsvp", (req, res) => {
    const event = db.events.find((e) => e.id === req.params.id);
    if (!event) return res.status(404).json({ error: "Acara tidak ditemukan." });
    const delta = req.body?.attending === false ? -1 : 1;
    event.rsvpCount = Math.max(0, event.rsvpCount + delta);
    saveDb();
    res.json(event);
  });
  app.get("/api/export/sql", (_req, res) => {
    const sql = buildSqlDump();
    res.setHeader("Content-Type", "application/sql; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="database_silsilah_aapanel.sql"');
    res.send(sql);
  });
  app.get("/api/export/php-zip", async (_req, res) => {
    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const phpRoot = path.resolve(process.cwd(), "php-app");
      if (!fs.existsSync(phpRoot)) {
        return res.status(404).json({ error: "Folder php-app tidak ditemukan." });
      }
      const addDir = (dirPath, zipFolder) => {
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        for (const entry of entries) {
          const full = path.join(dirPath, entry.name);
          const rel = zipFolder ? `${zipFolder}/${entry.name}` : entry.name;
          if (entry.isDirectory()) {
            addDir(full, rel);
          } else {
            zip.file(rel, fs.readFileSync(full));
          }
        }
      };
      addDir(phpRoot, "");
      zip.file("database.sql", buildSqlDump());
      zip.file("uploads/.gitkeep", "");
      const buf = await zip.generateAsync({ type: "nodebuffer" });
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", 'attachment; filename="silsilah-keluarga-php-aapanel.zip"');
      res.send(buf);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "Gagal membuat ZIP PHP." });
    }
  });
  const distDir = path.resolve(process.cwd(), "dist");
  const distIndex = path.join(distDir, "index.html");
  if (process.env.NODE_ENV !== "production" || !fs.existsSync(distIndex)) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(distIndex);
    });
  }
  const httpServer = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Silsilah Keluarga server running on http://0.0.0.0:${PORT}`);
  });
  httpServer.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `[Silsilah ERROR] Port ${PORT} sudah dipakai aplikasi lain. Ubah PORT di .env atau di pengaturan Node Project aaPanel.`
      );
    } else if (err.code === "EACCES") {
      console.error(
        `[Silsilah ERROR] Tidak ada izin untuk menggunakan port ${PORT}. Gunakan port di atas 1024 (contoh: 2400).`
      );
    } else {
      console.error("[Silsilah ERROR] Server gagal dijalankan:", err);
    }
    process.exit(1);
  });
}
startServer().catch((err) => {
  console.error("[Silsilah ERROR] Failed to start server:", err);
  process.exit(1);
});
