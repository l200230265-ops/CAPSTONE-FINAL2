import { useState, useRef, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'

import defaultAvatar from '../../assets/default-avatar.png'
import riwayatIcon from '../../assets/riwayat.png'
import insightIcon from '../../assets/insight.png'
import kategoriTerbanyakIcon from '../../assets/kategori-terbanyak.png'
import dusunIcon from '../../assets/dusun.png'
import editIcon from '../../assets/edit.png'

import { useSession } from '../context/SessionContext.jsx'
import { useReports } from '../context/ReportsContext.jsx'

import '../AdminApp.css'

export default function Profile(){
  const { user } = useSession()
  const { reports } = useReports()

  /* ======================
  FOTO & PROFILE STATE
  ====================== */
  const [photo, setPhoto] = useState(localStorage.getItem('profilePhoto'))
  const [menuOpen, setMenuOpen] = useState(false)
  const fileInputRef = useRef(null)
  const menuRef = useRef(null)
  const [nama] = useState('Admin')

  // State untuk filter pencarian tanggal statistik (Default: hari ini)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  /* ======================
  RIWAYAT AKTIVITAS
  ====================== */
  const aktivitas = useMemo(() => {
    return [...reports]
      .sort((a, b) => 
        new Date(b.createdAt || b.created_at || b.tanggal) - 
        new Date(a.createdAt || a.created_at || a.tanggal)
      )
      .slice(0, 20)
      .map(item => ({
        id: item.id,
        aksi: `${item.judul || 'Laporan'} (${item.status || '-'})`,
        waktu: item.tanggalLabel || new Date(item.createdAt || item.created_at || item.tanggal).toLocaleString('id-ID')
      }))
  }, [reports])

  /* ======================
  INSIGHT: RINGKASAN
  ====================== */
  const insightSummary = useMemo(() => {
    const kategoriCount = {}
    const dusunCount = {}

    reports.forEach(r => {
      const kategori = r.kategori || 'Lainnya'
      kategoriCount[kategori] = (kategoriCount[kategori] || 0) + 1

      const lokasi = r.dusun || r.alamat || '-'
      dusunCount[lokasi] = (dusunCount[lokasi] || 0) + 1
    })

    const kategoriTerbanyak = Object.keys(kategoriCount).sort((a, b) => kategoriCount[b] - kategoriCount[a])[0] || '-'
    const dusunTertinggi = Object.keys(dusunCount).sort((a, b) => dusunCount[b] - dusunCount[a])[0] || '-'

    return { kategoriTerbanyak, dusunTertinggi }
  }, [reports])

  /* ======================
  INSIGHT: LOGIKA STATISTIK HARIAN (7 HARI)
  ====================== */
  const statistikHarian = useMemo(() => {
    // Tentukan tanggal akhir berdasarkan input pencarian (default hari ini)
    const endDate = selectedDate ? new Date(selectedDate) : new Date()
    
    const labelHari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
    const dataset = []
    let totalLaporan7Hari = 0

    // Buat urutan rentang 7 hari ke belakang
    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date(endDate)
      targetDate.setDate(endDate.getDate() - i)
      
      const targetDateStr = targetDate.toDateString() // Format pencocokan tanggal tanpa jam
      const namaHari = labelHari[targetDate.getDay()]
      const tanggalFormat = targetDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

      // Hitung jumlah laporan yang masuk pada targetDate ini
      const jumlahLaporan = reports.filter(r => {
        const rDate = new Date(r.createdAt || r.created_at || r.tanggal)
        return rDate.toDateString() === targetDateStr
      }).length

      totalLaporan7Hari += jumlahLaporan

      dataset.push({
        labelDay: i === 0 && !selectedDate ? 'Hari ini' : namaHari,
        labelDate: tanggalFormat,
        count: jumlahLaporan
      })
    }

    // Cari nilai tertinggi untuk kalkulasi tinggi grafik bar (%) secara dinamis
    const maxCount = Math.max(...dataset.map(d => d.count), 1)
    const rataRata = (totalLaporan7Hari / 7).toFixed(1)

    return {
      dataset,
      totalLaporan7Hari,
      rataRata,
      maxCount
    }
  }, [reports, selectedDate])

  /* ======================
  FOTO HANDLER
  ====================== */
  const handleAvatarClick = (e) => {
    e.stopPropagation()
    if (!photo) fileInputRef.current?.click()
    else setMenuOpen(v => !v)
  }

  const handleChangePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setPhoto(reader.result)
      localStorage.setItem('profilePhoto', reader.result)
    }
    reader.readAsDataURL(file)
  }

  const removePhoto = () => {
    setPhoto(null)
    localStorage.removeItem('profilePhoto')
    setMenuOpen(false)
  }

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    window.addEventListener('click', handler)
    return () => window.removeEventListener('click', handler)
  }, [])

  return (
    <div className="profile-page">
      {/* HEADER */}
      <div className="profile-page__header">
        <div className="profile-page__avatar-wrap">
          <div className="profile-page__avatar" onClick={handleAvatarClick}>
            <img src={photo || defaultAvatar} alt="avatar" className="profile-page__img" />
            <div className="profile-page__avatar-overlay">
              <img src={editIcon} alt="edit" className="profile-page__avatar-edit-icon" />
            </div>
          </div>
          {menuOpen && (
            <div className="profile-page__menu" ref={menuRef}>
              <button onClick={() => fileInputRef.current?.click()}>Ganti Foto</button>
              <button onClick={removePhoto}>Hapus Foto</button>
            </div>
          )}
        </div>
        <div className="profile-page__identity">
          <h1 className="profile-page__name">{nama}</h1>
          <p className="profile-page__email">{user?.email || 'admin@gmail.com'}</p>
          <span className="profile-page__badge">Administrator</span>
        </div>
      </div>

      <input hidden type="file" accept="image/*" ref={fileInputRef} onChange={handleChangePhoto} />

      {/* CONTENT BOTTOM */}
      <div className="profile-page__bottom">
        
        {/* SEKSI KIRI: RIWAYAT AKTIVITAS */}
        <section className="profile-page__activity">
          <h2 className="section-title profile-page__section-with-icon">
            <img src={riwayatIcon} alt="" className="section-icon" />
            Riwayat Aktivitas Terbaru
          </h2>
          <ul className="activity-list">
            {aktivitas.map(item => (
              <li key={item.id} className="activity-list__item">
                <span className="activity-list__dot"/>
                <div className="activity-list__content">
                  <p className="activity-list__aksi">{item.aksi}</p>
                  <span className="activity-list__waktu">{item.waktu}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* SEKSI KANAN: INSIGHT LAPORAN & STATISTIK */}
        <section className="profile-page__insight">
          <div className="profile-page__insight-header">
            <h2 className="section-title profile-page__section-with-icon">
              <img src={insightIcon} alt="" className="section-icon" />
              Insight Laporan
            </h2>
            {/* Input Filter Pencarian Tanggal */}
            <div className="search-date-container">
              <input 
                type="date" 
                value={selectedDate} 
                onChange={(e) => setSelectedDate(e.target.value)} 
                className="search-date-input"
              />
            </div>
          </div>

          {/* Grid Konten Insight */}
          <div className="profile-page__insight-grid">
            
            {/* Sub-Kolom Kiri dari Insight: Ringkasan Kartu Kecil */}
            <div className="insight-cards-subgrid">
              <div className="insight-card">
                <div className="insight-card__icon">
                  <img src={kategoriTerbanyakIcon} alt="kategori" />
                </div>
                <div className="insight-card__body">
                  <p className="insight-card__label">Laporan terbanyak</p>
                  <p className="insight-card__value">{insightSummary.kategoriTerbanyak}</p>
                </div>
              </div>

              <div className="insight-card">
                <div className="insight-card__icon">
                  <img src={dusunIcon} alt="dusun" />
                </div>
                <div className="insight-card__body">
                  <p className="insight-card__label">Dusun aduan tertinggi</p>
                  <p className="insight-card__value">{insightSummary.dusunTertinggi}</p>
                </div>
              </div>
            </div>

            {/* Sub-Kolom Kanan dari Insight: Grafik Statistik Harian */}
            <div className="insight-chart-card">
              <div className="chart-header">
                <div>
                  <h3 className="chart-title">Statistik Harian</h3>
                  <p className="chart-subtitle">{statistikHarian.totalLaporan7Hari} dari minggu ini</p>
                </div>
                <div className="chart-avg-badge">
                  Rata-rata: {statistikHarian.rataRata}
                </div>
              </div>

              {/* Tempat Visualisasi Bar Chart */}
              <div className="chart-visualization">
                {statistikHarian.dataset.map((data, index) => {
                  // Hitung tinggi persen bar grafisnya
                  const barHeight = (data.count / statistikHarian.maxCount) * 100;
                  return (
                    <div key={index} className="chart-bar-container">
                      <div className="chart-bar-value-tooltip">{data.count}</div>
                      <div className="chart-bar-wrapper">
                        <div 
                          className="chart-bar-fill" 
                          style={{ height: `${barHeight || 5}%` }} // Minimal berikan 5% agar bar tetap terlihat tipis jika 0
                        />
                      </div>
                      <span className="chart-bar-day-label">{data.labelDay}</span>
                      <span className="chart-bar-date-label">{data.labelDate}</span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          <Link to="/admin/dashboard" className="profile-page__nav-link">
            Lihat semua laporan →
          </Link>
        </section>

      </div>
    </div>
  )
}