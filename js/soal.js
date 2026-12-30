// Bank soal. Urutan tiap baris: pertanyaan, jawaban benar, pilihan salah..., penjelasan.
// Pilihan jawaban diacak saat tampil. Easy 2 pilihan salah, Medium dan Hard 3 pilihan salah.
const SOAL = [
[ // Easy
['Siapa yang berperan sebagai produsen dalam rantai makanan?','Rumput','Belalang','Katak','Rumput membuat makanannya sendiri lewat fotosintesis.'],
['Apa yang dibutuhkan tumbuhan untuk fotosintesis?','Cahaya, air, dan karbon dioksida','Tanah, oksigen, dan gula','Angin, garam, dan oksigen','Ketiganya diubah menjadi glukosa dan oksigen.'],
['Hewan yang hanya makan tumbuhan disebut apa?','Herbivora','Karnivora','Omnivora','Contohnya belalang, kambing, dan kelinci.'],
['Hewan mana yang termasuk karnivora?','Elang','Kambing','Kelinci','Elang memakan hewan lain, misalnya ular dan tikus.'],
['Ayam makan biji dan juga cacing. Ayam termasuk apa?','Omnivora','Herbivora','Karnivora','Omnivora memakan tumbuhan dan hewan.'],
['Siapa yang memakan belalang?','Katak','Rumput','Padi','Katak adalah pemakan serangga.'],
['Makhluk hidup mana yang mengurai sisa daun dan bangkai?','Jamur','Belalang','Elang','Jamur adalah dekomposer, begitu juga banyak bakteri.'],
['Mana urutan rantai makanan yang benar?','Rumput, belalang, katak, ular','Belalang, rumput, ular, katak','Ular, katak, rumput, belalang','Rantai makanan dimulai dari produsen.'],
['Apa sumber energi utama bagi hampir semua ekosistem?','Matahari','Bulan','Angin','Tumbuhan menangkap energi matahari, lalu energinya berpindah lewat makanan.'],
['Gas apa yang dihasilkan fotosintesis dan kita butuhkan untuk bernapas?','Oksigen','Karbon dioksida','Nitrogen','Tumbuhan melepas oksigen saat berfotosintesis.'],
['Konsumen tingkat I memakan apa?','Produsen','Konsumen tingkat II','Predator puncak','Konsumen tingkat I adalah herbivora, pemakan tumbuhan.'],
['Mana yang termasuk benda tak hidup (abiotik) di ekosistem?','Air','Cacing','Lumut','Air, tanah, udara, dan cahaya adalah komponen abiotik.'],
['Mana yang termasuk komponen hidup (biotik) di kolam?','Ikan','Batu','Suhu air','Semua makhluk hidup adalah komponen biotik.'],
['Tempat hidup alami suatu makhluk hidup disebut apa?','Habitat','Populasi','Mangsa','Contohnya, habitat katak adalah sawah dan tepi kolam.'],
['Hewan yang memburu hewan lain disebut apa?','Predator','Mangsa','Produsen','Hewan yang diburu disebut mangsa.'],
['Apa akibat membuang limbah ke sungai?','Air tercemar dan ikan bisa mati','Air menjadi lebih jernih','Ikan bertambah cepat besar','Limbah meracuni air dan mengurangi oksigen di dalamnya.']
],
[ // Medium
['Ular sawah terus diburu sampai jumlahnya turun drastis. Apa yang paling mungkin terjadi lebih dulu?','Jumlah katak naik','Jumlah belalang naik','Jumlah elang naik','Rumput berhenti tumbuh','Ular memangsa katak, jadi tanpa ular lebih banyak katak bertahan hidup.'],
['Semua belalang di sawah mati karena pestisida. Siapa yang paling dulu kekurangan makanan?','Katak','Ular','Elang','Jamur','Katak memakan belalang secara langsung.'],
['Apa yang terjadi kalau semua dekomposer hilang?','Sisa makhluk hidup menumpuk dan tanah miskin zat hara','Tumbuhan tumbuh lebih subur','Jumlah oksigen langsung bertambah','Rantai makanan menjadi lebih panjang','Dekomposer mengembalikan zat hara ke tanah.'],
['Burung jalak memakan kutu di punggung kerbau. Hubungan ini disebut apa?','Simbiosis mutualisme','Simbiosis parasitisme','Simbiosis komensalisme','Kompetisi','Jalak mendapat makanan, kerbau bebas dari kutu. Keduanya untung.'],
['Tali putri menyerap makanan dari tanaman yang ditumpanginya. Hubungan ini disebut apa?','Simbiosis parasitisme','Simbiosis mutualisme','Simbiosis komensalisme','Predasi','Tali putri untung, tanaman inangnya rugi.'],
['Anggrek menempel di pohon besar tanpa merugikannya. Hubungan ini disebut apa?','Simbiosis komensalisme','Simbiosis mutualisme','Simbiosis parasitisme','Kompetisi','Anggrek mendapat tempat dan cahaya, pohonnya tidak terpengaruh.'],
['Apa beda jaring makanan dengan rantai makanan?','Jaring terdiri dari banyak rantai yang saling terhubung','Jaring tidak punya produsen','Jaring hanya ada di laut','Jaring hanya berisi karnivora','Satu hewan biasanya punya lebih dari satu sumber makanan.'],
['Sisa pupuk mengalir ke danau dan alga tumbuh sangat lebat. Apa akibatnya bagi ikan?','Ikan kekurangan oksigen','Ikan mendapat lebih banyak oksigen','Air menjadi lebih jernih','Ikan berubah jadi pemakan alga','Saat alga mati dan diurai, bakteri menghabiskan oksigen di air.'],
['Sekelompok rusa sejenis yang hidup di satu padang rumput disebut apa?','Populasi','Komunitas','Ekosistem','Individu','Populasi adalah kumpulan makhluk hidup sejenis di satu tempat.'],
['Rumput dimakan belalang, belalang dimakan katak, katak dimakan ular. Ular adalah konsumen tingkat berapa?','III','I','II','IV','Belalang tingkat I, katak tingkat II, ular tingkat III.'],
['Mengapa ekosistem darat biasanya butuh banyak sekali produsen?','Produsen menopang energi semua tingkat di atasnya','Produsen memakan konsumen','Produsen tidak butuh cahaya','Produsen selalu berumur pendek','Energi yang berpindah ke tiap tingkat hanya sebagian kecil.'],
['Hutan bakau di pesisir ditebang habis. Apa dampak langsungnya?','Pantai lebih mudah terkikis ombak','Air laut menjadi tawar','Jumlah ikan kecil bertambah','Pasang surut berhenti','Akar bakau menahan ombak dan jadi tempat berlindung anak ikan.'],
['Burung hantu di kebun habis diburu. Apa yang mungkin terjadi pada tikus?','Jumlahnya naik dan merusak tanaman','Jumlahnya langsung habis','Berubah jadi karnivora','Pindah ke laut','Tanpa pemangsa, tikus berkembang biak lebih bebas.'],
['Mana contoh adaptasi tingkah laku?','Paus muncul ke permukaan untuk bernapas','Paruh elang melengkung tajam','Kaki bebek berselaput','Daun kaktus berbentuk duri','Tiga pilihan lain adalah adaptasi bentuk tubuh.'],
['Kambing dan sapi makan rumput di padang yang sama dan rumputnya terbatas. Apa yang terjadi di antara mereka?','Kompetisi','Predasi','Mutualisme','Parasitisme','Mereka bersaing memperebutkan makanan yang sama.'],
['Ikan asing dilepas ke danau dan tidak punya pemangsa di sana. Apa risikonya?','Jumlahnya melonjak dan mendesak ikan asli','Ikan asli pasti bertambah banyak','Danau berubah jadi asin','Tidak ada pengaruh sama sekali','Spesies asing bisa menghabiskan makanan atau memangsa ikan asli.']
],
[ // Hard
['Rumput menyimpan energi 20.000 kkal dan 10% berpindah di tiap tingkat. Berapa yang sampai ke ular, jika urutannya rumput, belalang, katak, ular?','20 kkal','2.000 kkal','200 kkal','2 kkal','Energinya menyusut tiga kali: 2.000 di belalang, 200 di katak, 20 di ular.'],
['Produsen menyimpan 50.000 kkal dan 10% berpindah di tiap tingkat. Berapa energi di konsumen tingkat II?','500 kkal','5.000 kkal','50 kkal','25.000 kkal','Tingkat I menerima 5.000 kkal, tingkat II menerima 500 kkal.'],
['Elang menerima 8 kkal dari ular. Jika 10% energi berpindah di tiap tingkat, berapa energi di belalang? Urutannya belalang, katak, ular, elang.','8.000 kkal','800 kkal','80 kkal','80.000 kkal','Hitung mundur: ular 80, katak 800, belalang 8.000 kkal.'],
['Mengapa rantai makanan jarang lebih dari lima tingkat?','Energi yang tersisa terlalu sedikit','Predator selalu berumur pendek','Produsen berhenti berfotosintesis','Dekomposer memakan semua predator','Sekitar 90% energi tidak berpindah di tiap tingkat.'],
['Danau tercemar merkuri. Di tubuh siapa kadarnya paling tinggi?','Burung pemakan ikan besar','Fitoplankton','Udang kecil','Ikan pemakan plankton','Merkuri menumpuk makin pekat di tingkat atas. Ini disebut biomagnifikasi.'],
['Ekosistem mana yang paling tahan jika satu spesies hilang?','Yang jaring makanannya punya banyak jalur','Yang hanya punya satu rantai makanan','Yang tidak punya dekomposer','Yang hanya punya satu jenis produsen','Pemangsa masih bisa beralih ke sumber makanan lain.'],
['Jumlah kelinci di padang naik pesat. Apa yang biasanya terjadi pada jumlah rubah pemangsanya?','Naik juga, tapi menyusul belakangan','Turun saat itu juga','Tetap selamanya','Naik lebih dulu daripada kelinci','Rubah berkembang biak lebih baik setelah makanannya melimpah.'],
['Rusa terlalu banyak sampai pohon muda habis dimakan. Serigala lalu dikembalikan ke kawasan itu. Apa yang diharapkan terjadi?','Pohon muda pulih karena rusa berkurang','Pohon muda makin habis','Rusa bertambah banyak','Serigala memakan pohon muda','Pengaruh predator bisa merambat sampai ke produsen.'],
['Lava yang membeku mulai ditumbuhi makhluk hidup. Siapa yang biasanya datang paling awal?','Lumut kerak','Pohon jati','Semak berbunga','Rumput gajah','Lumut kerak adalah perintis. Ia membantu melapukkan batu menjadi tanah.'],
['Apa peran bakteri Rhizobium di akar kacang-kacangan?','Mengikat nitrogen dari udara','Menghasilkan cahaya','Menyerap oksigen dari daun','Mengurai batu menjadi air','Nitrogen itu diubah ke bentuk yang bisa dipakai tumbuhan.'],
['Petani memakai pestisida yang sama bertahun-tahun dan hamanya makin sulit mati. Mengapa?','Hama yang tahan racun selamat lalu berkembang biak','Pestisida berubah menjadi pupuk','Hama belajar menghindari racun','Tanaman melindungi hama','Keturunan hama yang selamat mewarisi sifat tahan racun.'],
['Satu pohon besar dihuni ribuan ulat, dan ulat dimakan puluhan burung. Seperti apa piramida jumlahnya?','Sempit di dasar karena produsennya hanya satu','Paling lebar di dasar','Sama lebar di semua tingkat','Tidak punya dasar','Piramida jumlah bisa tidak beraturan, sedangkan piramida energi selalu lebar di dasar.'],
['Jagung berisi 10.000 kkal diberikan ke ayam, lalu ayamnya dimakan manusia. Jika 10% berpindah di tiap tingkat, berapa yang sampai ke manusia?','100 kkal','1.000 kkal','10 kkal','9.000 kkal','Ayam menerima 1.000 kkal, manusia menerima 100 kkal.'],
['Proses mana yang mengembalikan karbon dioksida ke udara?','Respirasi dan pembakaran','Fotosintesis','Pengendapan hujan','Penguapan air','Fotosintesis justru mengambil karbon dioksida dari udara.'],
['Dari kolam, 40 ikan ditandai lalu dilepas. Besoknya 50 ikan ditangkap dan 10 di antaranya bertanda. Berapa perkiraan jumlah ikan di kolam?','200 ekor','90 ekor','400 ekor','500 ekor','Bagian yang bertanda 10 dari 50, atau 20%. Jadi 40 ikan itu kira-kira 20% dari 200.']
]
];
