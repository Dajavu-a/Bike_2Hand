<template>
  <q-page class="q-pa-md bg-grey-2">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5">จัดการร้านเช่ารถ</div>
        <div class="text-grey-7">จัดการข้อมูลรถและตรวจสอบคำขอจองจากลูกค้า</div>
      </div>
      <q-btn color="primary" icon="add" label="เพิ่มรถ" @click="openCreate" />
    </div>

    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-sm-4">
        <q-card flat bordered>
          <q-card-section class="row items-center q-gutter-md">
            <q-icon name="two_wheeler" size="32px" color="primary" />
            <div>
              <div class="text-caption text-grey-7">รถทั้งหมด</div>
              <div class="text-h6">{{ store.vehicles.length }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-4">
        <q-card flat bordered>
          <q-card-section class="row items-center q-gutter-md">
            <q-icon name="event_note" size="32px" color="orange" />
            <div>
              <div class="text-caption text-grey-7">คำขอรอยืนยัน</div>
              <div class="text-h6">{{ pendingBookings }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-4">
        <q-card flat bordered>
          <q-card-section class="row items-center q-gutter-md">
            <q-icon name="task_alt" size="32px" color="positive" />
            <div>
              <div class="text-caption text-grey-7">ยืนยันแล้ว</div>
              <div class="text-h6">{{ confirmedBookings }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <q-tabs v-model="activeTab" align="left" active-color="primary" indicator-color="primary">
      <q-tab name="vehicles" icon="two_wheeler" label="จัดการรถ" />
      <q-tab name="bookings" icon="event" label="รายการจอง" />
    </q-tabs>

    <q-tab-panels v-model="activeTab" animated class="bg-transparent">
      <q-tab-panel name="vehicles" class="q-pa-none">
        <q-card flat bordered>
          <q-table
            :rows="store.vehicles"
            :columns="vehicleColumns"
            row-key="id"
            flat
            :pagination="{ rowsPerPage: 8 }"
            no-data-label="ยังไม่มีข้อมูลรถ"
          >
            <template #body-cell-name="props">
              <q-td :props="props"
                ><strong>{{ props.row.brand }} {{ props.row.name }}</strong>
                <div class="text-caption text-grey-7">
                  {{ props.row.cc }} cc ·
                  {{ props.row.category === 'Big Bike' ? 'บิ๊กไบค์' : 'บิ๊กสกู๊ตเตอร์' }}
                </div></q-td
              >
            </template>
            <template #body-cell-pricePerDay="props"
              ><q-td :props="props">{{ formatPrice(props.value) }} / วัน</q-td></template
            >
            <template #body-cell-active="props">
              <q-td :props="props"
                ><q-badge :color="props.value ? 'positive' : 'grey-6'">{{
                  props.value ? 'เปิดให้เช่า' : 'ปิดให้เช่า'
                }}</q-badge></q-td
              >
            </template>
            <template #body-cell-actions="props">
              <q-td :props="props" class="text-right">
                <q-btn
                  flat
                  round
                  dense
                  color="primary"
                  icon="edit"
                  aria-label="แก้ไขรถ"
                  @click="openEdit(props.row)"
                />
                <q-btn
                  flat
                  round
                  dense
                  color="negative"
                  icon="delete_outline"
                  aria-label="ลบรถ"
                  @click="confirmDelete(props.row)"
                />
              </q-td>
            </template>
          </q-table>
        </q-card>
      </q-tab-panel>

      <q-tab-panel name="bookings" class="q-pa-none">
        <q-card flat bordered>
          <q-table
            :rows="store.bookings"
            :columns="bookingColumns"
            row-key="id"
            flat
            :pagination="{ rowsPerPage: 8 }"
            no-data-label="ยังไม่มีรายการจอง"
          >
            <template #body-cell-booking="props">
              <q-td :props="props"
                ><strong>{{ props.row.vehicleName }}</strong>
                <div class="text-caption text-grey-7">
                  {{ props.row.customerName }} · {{ props.row.phone }}
                </div></q-td
              >
            </template>
            <template #body-cell-period="props"
              ><q-td :props="props"
                >{{ formatDate(props.row.startDate) }} – {{ formatDate(props.row.endDate) }}
                <div class="text-caption text-grey-7">{{ props.row.days }} วัน</div></q-td
              ></template
            >
            <template #body-cell-total="props"
              ><q-td :props="props"
                ><strong>{{ formatPrice(props.value) }}</strong></q-td
              ></template
            >
            <template #body-cell-status="props">
              <q-td :props="props"
                ><q-badge :color="statusColor(props.value)">{{
                  statusLabel(props.value)
                }}</q-badge></q-td
              >
            </template>
            <template #body-cell-actions="props">
              <q-td :props="props" class="text-right">
                <q-btn
                  v-if="props.row.status === 'pending'"
                  flat
                  dense
                  color="positive"
                  label="ยืนยัน"
                  @click="setBookingStatus(props.row.id, 'confirmed')"
                />
                <q-btn
                  v-if="props.row.status !== 'cancelled'"
                  flat
                  dense
                  color="negative"
                  label="ยกเลิก"
                  @click="setBookingStatus(props.row.id, 'cancelled')"
                />
              </q-td>
            </template>
          </q-table>
        </q-card>
      </q-tab-panel>
    </q-tab-panels>

    <q-dialog v-model="vehicleDialog" persistent>
      <q-card style="width: 600px; max-width: 90vw">
        <q-form @submit.prevent="saveVehicle">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6 text-weight-bold">{{ editing ? 'แก้ไขข้อมูลรถ' : 'เพิ่มรถใหม่' }}</div>
            <q-btn flat round dense icon="close" aria-label="ปิด" @click="vehicleDialog = false" />
          </q-card-section>
          <q-separator />
          <q-card-section class="q-gutter-md">
            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <q-input v-model="form.brand" outlined label="ยี่ห้อ" :rules="requiredRule" />
              </div>
              <div class="col-12 col-sm-6">
                <q-input v-model="form.name" outlined label="รุ่นรถ" :rules="requiredRule" />
              </div>
            </div>
            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <q-select
                  v-model="form.category"
                  :options="vehicleCategories"
                  outlined
                  emit-value
                  map-options
                  label="ประเภทรถ"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.number="form.cc"
                  type="number"
                  min="1"
                  outlined
                  label="ขนาดเครื่องยนต์ (cc)"
                  :rules="positiveNumberRule"
                />
              </div>
            </div>
            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.number="form.pricePerDay"
                  type="number"
                  min="1"
                  outlined
                  label="ค่าเช่าต่อวัน (บาท)"
                  :rules="positiveNumberRule"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input v-model="form.fuel" outlined label="ประเภทน้ำมัน" :rules="requiredRule" />
              </div>
            </div>
            <q-input v-model="form.transmission" outlined label="ระบบเกียร์" :rules="requiredRule" />
            <q-input
              v-model="form.description"
              outlined
              type="textarea"
              autogrow
              label="รายละเอียดรถ"
              :rules="requiredRule"
            />
            <q-input v-model="form.image" outlined label="URL รูปรถ" :rules="requiredRule" />
            <q-toggle v-model="form.active" label="เปิดให้ลูกค้าจองรถคันนี้" color="positive" />
          </q-card-section>
          <q-card-actions align="right" class="q-pa-md">
            <q-btn flat label="ยกเลิก" @click="vehicleDialog = false" />
            <q-btn
              unelevated
              rounded
              color="primary"
              type="submit"
              :label="editing ? 'บันทึกการแก้ไข' : 'เพิ่มรถ'"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRentalStore } from '@/stores/rental-store'

const $q = useQuasar()
const store = useRentalStore()
const activeTab = ref('vehicles')
const vehicleDialog = ref(false)
const editing = ref(false)
const requiredRule = [(value) => Boolean(value) || 'กรุณากรอกข้อมูล']
const positiveNumberRule = [(value) => Number(value) > 0 || 'กรุณากรอกตัวเลขที่มากกว่า 0']
const vehicleCategories = [
  { label: 'บิ๊กไบค์', value: 'Big Bike' },
  { label: 'บิ๊กสกู๊ตเตอร์', value: 'Big Scooter' },
]
const emptyVehicle = () => ({
  id: '',
  brand: '',
  name: '',
  category: 'Big Bike',
  cc: 400,
  pricePerDay: 1500,
  fuel: 'เบนซิน 95',
  transmission: '6 เกียร์',
  description: '',
  image:
    'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=85',
  active: true,
})
const form = reactive(emptyVehicle())
const vehicleColumns = [
  { name: 'name', label: 'รถ', field: 'name', align: 'left', sortable: true },
  { name: 'pricePerDay', label: 'ค่าเช่า', field: 'pricePerDay', align: 'left', sortable: true },
  { name: 'active', label: 'สถานะ', field: 'active', align: 'left' },
  { name: 'actions', label: '', field: 'actions', align: 'right' },
]
const bookingColumns = [
  { name: 'booking', label: 'รายการจอง', field: 'vehicleName', align: 'left' },
  { name: 'period', label: 'วันเช่า', field: 'startDate', align: 'left' },
  { name: 'total', label: 'ยอดรวม', field: 'total', align: 'left', sortable: true },
  { name: 'status', label: 'สถานะ', field: 'status', align: 'left' },
  { name: 'actions', label: 'จัดการ', field: 'actions', align: 'right' },
]
const pendingBookings = computed(
  () => store.bookings.filter((booking) => booking.status === 'pending').length,
)
const confirmedBookings = computed(
  () => store.bookings.filter((booking) => booking.status === 'confirmed').length,
)

function openCreate() {
  Object.assign(form, emptyVehicle())
  editing.value = false
  vehicleDialog.value = true
}

function openEdit(vehicle) {
  Object.assign(form, vehicle)
  editing.value = true
  vehicleDialog.value = true
}

async function saveVehicle() {
  try {
    await store.saveVehicle({ ...form })
    vehicleDialog.value = false
    $q.notify({ type: 'positive', message: editing.value ? 'บันทึกข้อมูลรถแล้ว' : 'เพิ่มรถเรียบร้อยแล้ว' })
  } catch (error) {
    $q.notify({ type: 'negative', message: error.message || 'บันทึกข้อมูลไม่สำเร็จ' })
  }
}

function confirmDelete(vehicle) {
  $q.dialog({
    title: 'ลบข้อมูลรถ',
    message: `ต้องการลบ ${vehicle.brand} ${vehicle.name} ใช่หรือไม่?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await store.deleteVehicle(vehicle.id)
      $q.notify({ type: 'positive', message: 'ลบข้อมูลรถแล้ว' })
    } catch (error) {
      $q.notify({ type: 'negative', message: error.message || 'ลบข้อมูลไม่สำเร็จ' })
    }
  })
}

async function setBookingStatus(id, status) {
  try {
    await store.updateBookingStatus(id, status)
    $q.notify({
      type: 'positive',
      message: status === 'confirmed' ? 'ยืนยันการจองแล้ว' : 'ยกเลิกรายการจองแล้ว',
    })
  } catch (error) {
    $q.notify({ type: 'negative', message: error.message || 'อัปเดตสถานะไม่สำเร็จ' })
  }
}

function formatPrice(value) {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function statusLabel(status) {
  return { pending: 'รอยืนยัน', confirmed: 'ยืนยันแล้ว', cancelled: 'ยกเลิกแล้ว' }[status] || status
}

function statusColor(status) {
  return { pending: 'orange-8', confirmed: 'positive', cancelled: 'grey-7' }[status] || 'grey-7'
}
</script>
