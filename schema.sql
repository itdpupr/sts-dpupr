CREATE TABLE IF NOT EXISTS opsi(id INTEGER PRIMARY KEY, jenis TEXT NOT NULL, nama TEXT NOT NULL, info TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS sts(id INTEGER PRIMARY KEY, urut INTEGER NOT NULL, bidang TEXT, tahun TEXT, data TEXT NOT NULL, dibuat TEXT DEFAULT CURRENT_TIMESTAMP);
WITH d(jenis,nama,info) AS (VALUES
('rekening','012.00.03.00002.2',''),('keterangan','Denda keterlambatan',''),
('pekerjaan','Pemeliharaan Berkala Jalan','BM'),('cv','NAMA CV','HATNI'),
('pa','Ir. EDY SUPRIADI EFFENDY, S.ST','19690212 198903 1 008'),
('bendahara','RAHMAWATI,S Ak','19840704 200904 2 003'),('tahun','2025',''),('tahun','2026',''))
INSERT INTO opsi(jenis,nama,info) SELECT * FROM d WHERE NOT EXISTS(SELECT 1 FROM opsi);
