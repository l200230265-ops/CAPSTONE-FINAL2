import { useMemo, useState, useEffect } from 'react'
import { useReports } from '../context/ReportsContext.jsx'
import * as XLSX from 'xlsx' // <--- IMPORT PUSTAKA UNTUK DOWNLOAD EXCEL
import '../AdminApp.css'

export default function Arsip() {
  const { reports } = useReports()
  
  // State untuk melacak periode aktif (Format: "YYYY-MM")
  const [selectedPeriod, setSelectedPeriod] = useState('')

  /* =========================================================
     1. SET DEFAULT PERIODE KE BULAN & TAHUN SAAT INI
  ========================================================= */
  useEffect(() => {
    const hariIni = new Date()
    const tahun = hariIni.getFullYear()
    const bulan = String(hariIni.getMonth() + 1).padStart(2, '0')
    setSelectedPeriod(`${tahun}-${bulan}`) // Default: "2026-06"
  }, [])

  /* =========================================================
     2. LOGIKA STRUKTUR JUDUL LABEL UNTUK TOMBOL HIJAU & TABEL
  ========================================================= */
  const labelPeriodeAktif = useMemo(() => {
    if (!selectedPeriod) return 'Pilih Periode'
    const [year, month] = selectedPeriod.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1, 1)
    
    // Format lokal Indonesia: "Juni 2026"
    return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
  }, [selectedPeriod])

  /* =========================================================
     3. FILTER DATA LAPORAN BERDASARKAN PERIODE YANG DIPILIH
  ========================================================= */
  const laporanBulanTerpilih = useMemo(() => {
    if (!selectedPeriod) return []
    
    return reports.filter(report => {
      const date = new Date(report.createdAt || report.created_at || report.tanggal)
      if (isNaN(date.getTime())) return false

      const rYear = date.getFullYear()
      const rMonth = String(date.getMonth() + 1).padStart(2, '0')
      const rPeriod = `${rYear}-${rMonth}`

      return rPeriod === selectedPeriod
    })
  }, [reports, selectedPeriod])

  /* =========================================================
     4. FUNGSI EKSPOR DATA KE EXCEL (.XLSX)
  ========================================================= */
  const handleDownloadExcel = () => {
    if (laporanBulanTerpilih.length === 0) {
      alert(`Tidak ada data laporan pada periode ${labelPeriodeAktif} untuk di-download.`)
      return
    }

    const dataExcel = laporanBulanTerpilih.map((item, index) => ({
      'No': index + 1,
      'Judul Laporan': item.judul || 'Laporan Tanpa Judul',
      'Kategori': item.kategori || 'Lainnya',
      'Dusun / Alamat': item.dusun || item.alamat || '-',
      'Tanggal Masuk': new Date(item.createdAt || item.created_at || item.tanggal).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),
      'Status Akhir': item.status || 'Pending'
    }))

    const worksheet = XLSX.utils.json_to_sheet(dataExcel)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Arsip Laporan")

    const maxCols = [{ wch: 6 }, { wch: 45 }, { wch: 18 }, { wch: 35 }, { wch: 20 }, { wch: 15 }]
    worksheet['!cols'] = maxCols

    XLSX.writeFile(workbook, `Arsip_Laporan_${labelPeriodeAktif.replace(/\s+/g, '_')}.xlsx`)
  }

  return (
    <div className="arsip-page">
      {/* HEADER HALAMAN */}
      <div className="arsip-page__header">
        <h1 className="arsip-page__title">Arsip Laporan Per Bulan</h1>
        <p className="arsip-page__subtitle">
          Seluruh rekaman data pengaduan masyarakat yang tersimpan rapi berdasarkan waktu.
        </p>
      </div>

      <div className="arsip-page__content">
        {/* KOLOM KIRI: DAFTAR BULAN ARSIP */}
        <div className="arsip-sidebar">
          <h3 className="arsip-sidebar__title">Pilih Periode</h3>
          <ul className="arsip-month-list">
            <li>
              {/* METODE BARU: Menggunakan kombinasi UI flexbox solid tanpa menyembunyikan input secara ekstrem */}
              <div 
                className="arsip-month-btn active" 
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: '8px',
                  width: '100%',
                  padding: '14px 16px',
                  background: '#5e8d7e',
                  borderRadius: '12px',
                  boxSizing: 'border-box'
                }}
              >
                {/* Info Text Periode dan Jumlah Laporan */}
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                  <span style={{ color: '#ffffff', fontWeight: '700', fontSize: '0.95rem' }}>
                    {labelPeriodeAktif}
                  </span>
                  <span style={{ background: 'rgba(255,255,255,0.2)', color: '#ffffff', padding: '2px 8px', borderRadius: '99px', fontSize: '0.8rem' }}>
                    {laporanBulanTerpilih.length} Laporan
                  </span>
                </div>

                {/* INPUT PILIHAN BULAN DAN TAHUN - TAMPIL MANUAL INDEPENDEN */}
                <input 
                  type="month" 
                  value={selectedPeriod}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedPeriod(e.target.value)
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(255,255,255,0.3)',
                    backgroundColor: '#ffffff',
                    color: '#333333',
                    fontSize: '0.85rem',
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                    boxSizing: 'border-box',
                    marginTop: '4px'
                  }}
                />
              </div>
            </li>
          </ul>
        </div>

        {/* KOLOM KANAN: DAFTAR TABEL LAPORAN */}
        <div className="arsip-main-table">
          <div className="arsip-table-header-row">
            <h2 className="arsip-table-title">
              Detail Laporan: <span className="text-highlight">{labelPeriodeAktif}</span>
            </h2>
            
            {/* TOMBOL DOWNLOAD EXCEL */}
            <button 
              type="button" 
              className="arsip-download-btn"
              onClick={handleDownloadExcel}
              disabled={laporanBulanTerpilih.length === 0}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              Download Excel
            </button>
          </div>

          <div className="arsip-table-wrapper" style={{ maxHeight: '420px', overflowY: 'auto' }}>
            <table className="arsip-table">
              <thead style={{ position: 'sticky', top: 0, backgroundColor: '#ffffff', zIndex: 2 }}>
                <tr>
                  <th>No</th>
                  <th>Judul Laporan</th>
                  <th>Kategori</th>
                  <th>Dusun/Alamat</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {laporanBulanTerpilih.map((item, index) => (
                  <tr key={item.id || index}>
                    <td>{index + 1}</td>
                    <td className="table-judul">{item.judul || 'Laporan Tanpa Judul'}</td>
                    <td>{item.kategori || 'Lainnya'}</td>
                    <td>{item.dusun || item.alamat || '-'}</td>
                    <td>
                      {new Date(item.createdAt || item.created_at || item.tanggal).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td>
                      <span className={`arsip-status-badge ${String(item.status).toLowerCase().replace(/\s+/g, '-')}`}>
                        {item.status || 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
                
                {laporanBulanTerpilih.length === 0 && (
                  <tr>
                    <td colSpan="6" className="table-empty-row" style={{ textAlign: 'center', padding: '32px', color: '#888' }}>
                      Tidak ada rekaman data laporan pada periode {labelPeriodeAktif}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}