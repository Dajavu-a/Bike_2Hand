<template>
  <q-page class="q-pa-md bg-grey-2">
    <div class="row q-col-gutter-md">
      <div class="col-12">
        <q-card>
          <q-img
            src="/images/bike-rental-background.jpg"
            alt="กลุ่มผู้ขับขี่และรถบิ๊กไบค์"
            style="height: 320px"
            :img-style="{ objectPosition: 'center 55%' }"
          >
            <div
              class="absolute-full flex flex-center text-center text-white q-pa-md"
              style="background: rgba(0, 0, 0, 0.4)"
            >
              <div>
                <div class="text-h4">เช่าบิ๊กไบค์และบิ๊กสกู๊ตเตอร์</div>
                <div class="text-subtitle1 q-mt-sm">เลือกรถ ดูรายละเอียด และวางแผนทริปได้ในที่เดียว</div>
                <q-btn
                  class="q-mt-md"
                  color="primary"
                  label="ดูรายการรถ"
                  icon="two_wheeler"
                  @click="scrollToFleet"
                />
              </div>
            </div>
          </q-img>
        </q-card>
      </div>

      <div id="fleet" class="col-12">
        <div class="row items-center justify-between q-mb-sm">
          <div>
            <div class="text-h5">รายการรถ</div>
            <div class="text-grey-7">เลือกรุ่นและตรวจสอบค่าเช่าต่อวัน</div>
          </div>
          <q-badge color="primary">{{ filteredVehicles.length }} คัน</q-badge>
        </div>

        <q-card flat bordered>
          <q-card-section class="row q-col-gutter-md">
            <q-input
              v-model="search"
              class="col-12 col-md-6"
              outlined
              dense
              clearable
              label="ค้นหายี่ห้อหรือรุ่น"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
            <q-select
              v-model="category"
              class="col-12 col-md-3"
              :options="categories"
              outlined
              dense
              emit-value
              map-options
              label="ประเภทรถ"
            />
            <q-select
              v-model="ccRange"
              class="col-12 col-md-3"
              :options="ccOptions"
              outlined
              dense
              emit-value
              map-options
              label="ขนาดเครื่องยนต์"
            />
          </q-card-section>
        </q-card>
      </div>

      <div v-if="store.loading && !store.initialized" class="col-12">
        <q-card flat bordered class="text-center q-pa-lg">
          <q-spinner color="primary" size="2em" />
          <div class="q-mt-sm">กำลังโหลดข้อมูลรถ...</div>
        </q-card>
      </div>
      <div v-else-if="filteredVehicles.length" class="col-12">
        <div class="row q-col-gutter-md">
          <div
            v-for="vehicle in filteredVehicles"
            :key="vehicle.id"
            class="col-12 col-sm-6 col-md-4"
          >
            <q-card class="full-height">
              <q-img :src="vehicle.image" :alt="vehicle.name" :ratio="16 / 9">
                <q-badge class="absolute-top-left q-ma-sm" color="positive">พร้อมเช่า</q-badge>
                <q-badge class="absolute-top-right q-ma-sm" color="grey-8">
                  {{ vehicle.category === 'Big Bike' ? 'บิ๊กไบค์' : 'บิ๊กสกู๊ตเตอร์' }}
                </q-badge>
                <template #error>
                  <div class="absolute-full flex flex-center bg-grey-3">
                    <q-icon name="two_wheeler" size="48px" color="grey-6" />
                  </div>
                </template>
              </q-img>
              <q-card-section>
                <div class="text-caption text-grey-7">{{ vehicle.brand }}</div>
                <div class="text-h6">{{ vehicle.name }}</div>
                <div class="row q-gutter-xs q-mt-xs">
                  <q-chip dense color="blue-1" text-color="primary" icon="speed">
                    {{ vehicle.cc }} cc
                  </q-chip>
                  <q-chip dense color="grey-3" icon="local_gas_station">{{ vehicle.fuel }}</q-chip>
                  <q-chip dense color="grey-3" icon="settings">{{ vehicle.transmission }}</q-chip>
                </div>
                <div class="q-mt-sm text-body2">{{ vehicle.description }}</div>
              </q-card-section>
              <q-separator />
              <q-card-actions class="row items-center justify-between q-pa-md">
                <div>
                  <span class="text-h6 text-weight-bold">{{
                    formatPrice(vehicle.pricePerDay)
                  }}</span>
                  <span class="text-grey-7"> / วัน</span>
                </div>
                <q-btn color="primary" label="จองรถ" icon="event" @click="startBooking(vehicle)" />
              </q-card-actions>
            </q-card>
          </div>
        </div>
      </div>

      <div v-else-if="store.initialized && !store.apiError" class="col-12">
        <q-card flat bordered class="text-center q-pa-xl">
          <q-icon name="search_off" size="42px" color="grey-6" />
          <div class="text-h6 q-mt-sm">ไม่พบรถที่ตรงกับการค้นหา</div>
          <div class="text-grey-7">ลองเปลี่ยนคำค้นหาหรือเลือกประเภทรถอื่น</div>
        </q-card>
      </div>
    </div>

    <q-dialog v-model="bookingOpen" persistent>
      <q-card style="width: 480px; max-width: 90vw">
        <q-card-section class="row items-center justify-between">
          <div>
            <div class="text-h6">จอง {{ selectedVehicle?.name }}</div>
            <div class="text-grey-7">
              {{ selectedVehicle?.cc }} cc · {{ formatPrice(selectedVehicle?.pricePerDay || 0) }} /
              วัน
            </div>
          </div>
          <q-btn flat round dense icon="close" aria-label="ปิด" @click="bookingOpen = false" />
        </q-card-section>
        <q-separator />
        <q-card-section class="q-gutter-md">
          <q-input v-model="startDate" type="date" outlined label="วันรับรถ" :min="today" />
          <q-input v-model="endDate" type="date" outlined label="วันคืนรถ" :min="minimumReturnDate" />
          <q-input v-model="phone" outlined label="เบอร์โทรศัพท์ติดต่อ" mask="###-###-####" />
          <q-card flat bordered class="bg-grey-2">
            <q-card-section class="q-gutter-sm">
              <div class="row justify-between">
                <span>ระยะเวลาเช่า</span><strong>{{ rentalDays }} วัน</strong>
              </div>
              <div class="row justify-between">
                <span>ยอดรวมโดยประมาณ</span><strong>{{ formatPrice(estimatedTotal) }}</strong>
              </div>
            </q-card-section>
          </q-card>
          <div class="text-caption text-grey-7">การจองจะมีสถานะรอการยืนยันจากร้าน</div>
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat label="ยกเลิก" @click="bookingOpen = false" />
          <q-btn
            color="primary"
            label="ยืนยันการจอง"
            icon="event_available"
            :disable="!canSubmitBooking"
            @click="confirmBooking"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useRentalStore } from '@/stores/rental-store'

const $q = useQuasar()
const router = useRouter()
const store = useRentalStore()
const search = ref('')
const category = ref('all')
const ccRange = ref('all')
const bookingOpen = ref(false)
const selectedVehicle = ref(null)
const today = localDate(new Date())
const tomorrowDate = new Date()
tomorrowDate.setDate(tomorrowDate.getDate() + 1)
const tomorrow = localDate(tomorrowDate)
const startDate = ref(today)
const endDate = ref(tomorrow)
const phone = ref('')

const categories = [
  { label: 'ทุกประเภท', value: 'all' },
  { label: 'บิ๊กไบค์', value: 'Big Bike' },
  { label: 'บิ๊กสกู๊ตเตอร์', value: 'Big Scooter' },
]
const ccOptions = [
  { label: 'ทุกขนาดเครื่องยนต์', value: 'all' },
  { label: 'ไม่เกิน 350 cc', value: 'small' },
  { label: '351 - 750 cc', value: 'medium' },
  { label: 'มากกว่า 750 cc', value: 'large' },
]

const filteredVehicles = computed(() => {
  const term = search.value.trim().toLocaleLowerCase()
  return store.vehicles.filter((vehicle) => {
    const matchesText =
      !term ||
      `${vehicle.name} ${vehicle.brand} ${vehicle.category}`.toLocaleLowerCase().includes(term)
    const matchesCategory = category.value === 'all' || vehicle.category === category.value
    const matchesCc =
      ccRange.value === 'all' ||
      (ccRange.value === 'small' && vehicle.cc <= 350) ||
      (ccRange.value === 'medium' && vehicle.cc > 350 && vehicle.cc <= 750) ||
      (ccRange.value === 'large' && vehicle.cc > 750)
    return matchesText && matchesCategory && matchesCc && vehicle.active
  })
})
const rentalDays = computed(() => {
  const days = Math.ceil(
    (new Date(`${endDate.value}T00:00:00`) - new Date(`${startDate.value}T00:00:00`)) / 86400000,
  )
  return Math.max(days, 0)
})
const estimatedTotal = computed(() => rentalDays.value * (selectedVehicle.value?.pricePerDay || 0))
const minimumReturnDate = computed(() => {
  if (!startDate.value) return today
  const nextDate = new Date(`${startDate.value}T00:00:00`)
  nextDate.setDate(nextDate.getDate() + 1)
  return localDate(nextDate)
})
const canSubmitBooking = computed(
  () =>
    rentalDays.value > 0 &&
    phone.value.replace(/\D/g, '').length >= 9 &&
    Boolean(selectedVehicle.value),
)

function formatPrice(value) {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 0,
  }).format(value)
}

function localDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function scrollToFleet() {
  document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' })
}

function startBooking(vehicle) {
  if (!store.currentUser) {
    router.push({ name: 'login', query: { redirect: '/' } })
    return
  }
  if (store.currentUser.role !== 'customer') {
    $q.notify({ type: 'warning', message: 'บัญชีแอดมินไม่สามารถจองรถได้' })
    return
  }
  selectedVehicle.value = vehicle
  startDate.value = today
  endDate.value = tomorrow
  phone.value = ''
  bookingOpen.value = true
}

async function confirmBooking() {
  try {
    await store.createBooking({
      vehicleId: selectedVehicle.value.id,
      startDate: startDate.value,
      endDate: endDate.value,
      phone: phone.value,
    })
    bookingOpen.value = false
    $q.notify({
      type: 'positive',
      message: 'ส่งคำขอจองรถแล้ว',
      caption: 'ตรวจสอบสถานะได้ที่เมนูการจองของฉัน',
    })
    router.push({ name: 'my-bookings' })
  } catch (error) {
    $q.notify({ type: 'negative', message: error.message || 'ไม่สามารถทำรายการจองได้' })
  }
}
</script>
