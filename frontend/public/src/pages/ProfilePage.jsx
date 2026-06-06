import { useState, useEffect } from 'react'

import backIcon from '../assets/logo-kembali.png'
import defaultAvatar from '../assets/default-avatar.png'
import namaIcon from '../assets/nama-pengguna.png'
import alamatIcon from '../assets/alamat.png'
import teleponIcon from '../assets/nomor-telepon.png'
import statusIcon from '../assets/status.png'
import editProfilIcon from '../assets/edit-profil.png'

function ProfilePage({ user, onBack, onPhotoChange, onUpdateProfile, totalLaporan = 0 }) {
  const [isEditing, setIsEditing] = useState(false)
  const [address, setAddress] = useState(user.address || '')
  const [phone, setPhone] = useState(
    user.phone?.startsWith('+62') ? user.phone : '+62'
  )
  const [errorMessage, setErrorMessage] = useState('')

  // Membuat key unik berdasarkan ID atau Email agar antar akun tidak tertukar
  const userKey = user.id || user.email || 'guest'
  const storageKey = `profilePhoto_${userKey}`

  // Inisialisasi state photo
  const [photo, setPhoto] = useState(() => {
    return localStorage.getItem(storageKey) || user.photo || ''
  })

  // Sinkronisasi jika data user berubah atau saat pertama kali load
  useEffect(() => {
    setPhoto(localStorage.getItem(storageKey) || user.photo || '')
    setAddress(user.address || '')
    setPhone(user.phone?.startsWith('+62') ? user.phone : '+62')
  }, [user, storageKey])

  const showError = (message) => {
    setErrorMessage(message)
    setTimeout(() => setErrorMessage(''), 3000)
  }

  const handlePhoneChange = (value) => {
    let cleaned = value.replace(/[^\d+]/g, '')
    if (!cleaned.startsWith('+62')) {
      cleaned = '+62' + cleaned.replace(/^\+?62?/, '')
    }
    if (cleaned.length > 15) return
    setPhone(cleaned)
  }

  const handleSaveProfile = () => {
    if (!address.trim()) {
      showError('Alamat wajib diisi')
      return
    }
    if (phone.length < 11 || !phone.startsWith('+62')) {
      showError('Nomor telepon harus diawali +62 dan valid')
      return
    }
    if (onUpdateProfile) {
      onUpdateProfile({
        address: address.trim(),
        phone,
      })
    }
    setIsEditing(false)
    alert('Profil berhasil diperbarui!')
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const result = reader.result
      setPhoto(result) // Update state lokal untuk re-render
      localStorage.setItem(storageKey, result) // Simpan ke storage unik
      
      if (onPhotoChange) {
        onPhotoChange(result)
      }
    }
    reader.readAsDataURL(file)
  }

  const fields = [
    { icon: namaIcon, label: 'Nama Pengguna', value: user.name, editable: false },
    {
      icon: alamatIcon,
      label: 'Alamat',
      value: user.address || 'Belum diisi',
      editable: true,
      editEl: (
        <input
          type="text"
          className="profile-edit-input"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Masukkan alamat"
        />
      ),
    },
    {
      icon: teleponIcon,
      label: 'Nomor Telepon',
      value: user.phone || 'Belum diisi',
      editable: true,
      editEl: (
        <input
          type="text"
          className="profile-edit-input"
          value={phone}
          onChange={(e) => handlePhoneChange(e.target.value)}
          placeholder="+628123456789"
        />
      ),
    },
    { icon: statusIcon, label: 'Status', value: user.role || 'Pelapor', editable: false },
    { icon: editProfilIcon, label: 'Total Pengaduan', value: `${totalLaporan} Laporan Masuk`, editable: false }
  ]

  return (
    <section className="profile-screen">
      <div className="profile-topbar">
        <button className="profile-back-btn" onClick={onBack}>
          <img src={backIcon} alt="Kembali" className="profile-back-icon" />
        </button>
        <div>
          <h1 className="profile-topbar__title">Profil</h1>
          <p className="profile-topbar__sub">Kelola informasi akun Anda</p>
        </div>
      </div>

      {errorMessage && <div className="popup-error profile-error">{errorMessage}</div>}

      <div className="profile-body">
        <div className="profile-left">
          <label className="profile-avatar-wrap">
            <img src={photo || defaultAvatar} alt="Foto Profil" className="profile-avatar-img" />
            <input type="file" accept="image/*" className="upload-photo-input" onChange={handlePhotoChange} />
          </label>
          <h2 className="profile-avatar-name">{user.name}</h2>
          <p className="profile-avatar-email">{user.email}</p>
        </div>

        <div className="profile-right">
          <div className="profile-card">
            {fields.map((f, i) => (
              <div key={i} className={`profile-row ${i < fields.length - 1 ? 'profile-row--border' : ''}`}>
                <div className="profile-row__icon-wrap">
                  <img src={f.icon} alt="" className="profile-row__icon" />
                </div>
                <div className="profile-row__body">
                  <span className="profile-row__label">{f.label}</span>
                  {isEditing && f.editable ? (
                    f.editEl
                  ) : (
                    <span className="profile-row__value" style={f.label === 'Total Pengaduan' ? {fontWeight: '700', color: '#2c4a44'} : {}}>
                      {f.value}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button className="profile-action-btn" onClick={isEditing ? handleSaveProfile : () => setIsEditing(true)}>
            {!isEditing && <img src={editProfilIcon} alt="" className="profile-action-btn__icon" />}
            {isEditing ? 'Simpan Profil' : 'Edit Profil'}
          </button>
        </div>
      </div>
    </section>
  )
}

export default ProfilePage