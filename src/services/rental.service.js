import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.QCLI_API_URL || 'http://127.0.0.1:3007',
  headers: { 'Content-Type': 'application/json; charset=UTF-8' },
})

async function request(action, callback) {
  try {
    const response = await callback()
    return response.data
  } catch (error) {
    const message = axios.isAxiosError(error)
      ? error.response?.data?.message || 'ตรวจสอบว่า JSON Server กำลังทำงานที่พอร์ต 3007'
      : 'เกิดข้อผิดพลาดที่ไม่คาดคิด'
    throw new Error(`${action}ไม่สำเร็จ: ${message}`, { cause: error })
  }
}

export const getVehicles = () => request('โหลดข้อมูลรถ', () => api.get('/vehicles'))
export const getBookings = () => request('โหลดรายการจอง', () => api.get('/bookings'))
export const createVehicle = (vehicle) => request('เพิ่มข้อมูลรถ', () => api.post('/vehicles', vehicle))
export const updateVehicle = (id, vehicle) =>
  request('แก้ไขข้อมูลรถ', () => api.put(`/vehicles/${id}`, vehicle))
export const deleteVehicle = (id) => request('ลบข้อมูลรถ', () => api.delete(`/vehicles/${id}`))
export const createBooking = (booking) =>
  request('บันทึกรายการจอง', () => api.post('/bookings', booking))
export const updateBooking = (id, changes) =>
  request('แก้ไขรายการจอง', () => api.patch(`/bookings/${id}`, changes))
