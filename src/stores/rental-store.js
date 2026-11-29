import { reactive } from 'vue'
import {
  createBooking as createBookingRequest,
  createVehicle,
  deleteVehicle as deleteVehicleRequest,
  getBookings,
  getVehicles,
  updateBooking,
  updateVehicle,
} from '@/services/rental.service'

const AUTH_STORAGE_KEY = 'sandee-comp-user'
const LEGACY_STORAGE_KEY = 'sandee-comp-rental-v1'

function loadCurrentUser() {
  if (typeof window === 'undefined') return null
  try {
    const savedUser = window.localStorage.getItem(AUTH_STORAGE_KEY)
    if (savedUser) return JSON.parse(savedUser)
    const legacyData = window.localStorage.getItem(LEGACY_STORAGE_KEY)
    return legacyData ? JSON.parse(legacyData).currentUser || null : null
  } catch (error) {
    console.error('Unable to load saved user:', error)
    return null
  }
}

const state = reactive({
  vehicles: [],
  bookings: [],
  currentUser: loadCurrentUser(),
  loading: false,
  apiError: '',
  initialized: false,
})

function saveCurrentUser() {
  if (typeof window === 'undefined') return
  try {
    if (state.currentUser) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state.currentUser))
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
    }
    window.localStorage.removeItem(LEGACY_STORAGE_KEY)
  } catch (error) {
    console.error('Unable to save user:', error)
    throw new Error('บันทึกสถานะผู้ใช้ไม่สำเร็จ', { cause: error })
  }
}

function rentalDays(startDate, endDate) {
  return Math.ceil((new Date(`${endDate}T00:00:00`) - new Date(`${startDate}T00:00:00`)) / 86400000)
}

export function useRentalStore() {
  return {
    get vehicles() {
      return state.vehicles
    },
    get bookings() {
      return state.bookings
    },
    get currentUser() {
      return state.currentUser
    },
    get loading() {
      return state.loading
    },
    get apiError() {
      return state.apiError
    },
    get initialized() {
      return state.initialized
    },
    async loadData() {
      if (state.loading) return
      state.loading = true
      state.apiError = ''
      try {
        const [vehicles, bookings] = await Promise.all([getVehicles(), getBookings()])
        if (!Array.isArray(vehicles) || !Array.isArray(bookings)) {
          throw new Error('ข้อมูล API ต้องเป็นรายการรถและรายการจอง')
        }
        state.vehicles = vehicles
        state.bookings = bookings
        state.initialized = true
      } catch (error) {
        state.apiError = error.message || 'เชื่อมต่อ API ไม่สำเร็จ'
        throw error
      } finally {
        state.loading = false
      }
    },
    login(username, password, role) {
      const validCredentials =
        password === '123456' &&
        ((role === 'admin' && username === 'admin') ||
          (role === 'customer' && username === 'customer'))
      if (!validCredentials) throw new Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง')
      state.currentUser = {
        username,
        name: role === 'admin' ? 'ผู้ดูแลระบบ' : 'ลูกค้า Sandee',
        role,
      }
      saveCurrentUser()
    },
    logout() {
      state.currentUser = null
      saveCurrentUser()
    },
    async createBooking({ vehicleId, startDate, endDate, phone }) {
      if (!state.currentUser || state.currentUser.role !== 'customer')
        throw new Error('กรุณาเข้าสู่ระบบลูกค้าก่อนจองรถ')
      const localToday = new Date()
      const today = `${localToday.getFullYear()}-${String(localToday.getMonth() + 1).padStart(2, '0')}-${String(localToday.getDate()).padStart(2, '0')}`
      const days = rentalDays(startDate, endDate)
      if (!startDate || !endDate || startDate < today || !Number.isFinite(days) || days < 1) {
        throw new Error('วันรับรถต้องไม่ใช่วันย้อนหลัง และวันคืนรถต้องอยู่อย่างน้อย 1 วันถัดไป')
      }
      if (!phone || phone.replace(/\D/g, '').length < 9)
        throw new Error('กรุณากรอกเบอร์โทรศัพท์ที่ติดต่อได้')
      const vehicle = state.vehicles.find(
        (item) => String(item.id) === String(vehicleId) && item.active,
      )
      if (!vehicle) throw new Error('ไม่พบรถคันนี้หรือรถไม่พร้อมให้เช่า')
      const hasConflict = state.bookings.some(
        (booking) =>
          String(booking.vehicleId) === String(vehicleId) &&
          ['pending', 'confirmed'].includes(booking.status) &&
          startDate < booking.endDate &&
          endDate > booking.startDate,
      )
      if (hasConflict) throw new Error('รถคันนี้มีผู้จองในช่วงวันดังกล่าวแล้ว')
      const booking = await createBookingRequest({
        vehicleId,
        vehicleName: vehicle.name,
        username: state.currentUser.username,
        customerName: state.currentUser.name,
        phone,
        startDate,
        endDate,
        days,
        total: days * vehicle.pricePerDay,
        status: 'pending',
        createdAt: new Date().toISOString(),
      })
      state.bookings.unshift(booking)
    },
    async saveVehicle(vehicleData) {
      const { id, ...vehicle } = vehicleData
      const savedVehicle =
        id !== '' && id != null ? await updateVehicle(id, vehicle) : await createVehicle(vehicle)
      const existingIndex = state.vehicles.findIndex(
        (item) => String(item.id) === String(savedVehicle.id),
      )
      if (existingIndex === -1) {
        state.vehicles.unshift(savedVehicle)
      } else {
        state.vehicles.splice(existingIndex, 1, savedVehicle)
      }
    },
    async deleteVehicle(vehicleId) {
      await deleteVehicleRequest(vehicleId)
      state.vehicles = state.vehicles.filter((vehicle) => String(vehicle.id) !== String(vehicleId))
    },
    async updateBookingStatus(bookingId, status) {
      const index = state.bookings.findIndex((item) => String(item.id) === String(bookingId))
      if (index === -1) throw new Error('ไม่พบข้อมูลการจอง')
      const { id, ...bookingData } = state.bookings[index]
      const booking = await updateBooking(id, { ...bookingData, status })
      state.bookings.splice(index, 1, booking)
    },
  }
}
