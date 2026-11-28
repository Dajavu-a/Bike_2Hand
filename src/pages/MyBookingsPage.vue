<template>
  <q-page class="q-pa-md bg-grey-2">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5">การจองของฉัน</div>
        <div class="text-grey-7">ติดตามสถานะและรายละเอียดการเช่ารถ</div>
      </div>
      <q-btn outline color="primary" icon="search" label="เลือกรถเพิ่ม" to="/" />
    </div>

    <div v-if="myBookings.length" class="row q-col-gutter-md">
      <div v-for="booking in myBookings" :key="booking.id" class="col-12">
        <q-card flat bordered>
          <q-card-section class="row items-center q-col-gutter-md">
            <div class="col-auto">
              <q-icon name="two_wheeler" size="40px" color="primary" />
            </div>
            <div class="col">
              <div class="row items-center q-gutter-sm">
                <strong class="text-h6">{{ booking.vehicleName }}</strong>
                <q-badge :color="statusColor(booking.status)">
                  {{ statusLabel(booking.status) }}
                </q-badge>
              </div>
              <div class="text-grey-7">
                {{ formatDate(booking.startDate) }} – {{ formatDate(booking.endDate) }} ·
                {{ booking.days }} วัน
              </div>
              <div class="text-caption text-grey-7">
                เบอร์ติดต่อ {{ booking.phone }} · เลขที่ {{ booking.id }}
              </div>
            </div>
            <div class="col-12 col-sm-auto">
              <div class="text-caption text-grey-7">ยอดรวม</div>
              <strong class="text-h6 text-primary">{{ formatPrice(booking.total) }}</strong>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
    <q-card v-else flat bordered class="text-center q-pa-xl">
      <q-icon name="event_busy" size="44px" color="grey-6" />
      <div class="text-h6 q-mt-sm">ยังไม่มีรายการจอง</div>
      <div class="text-grey-7">เลือกรถที่ต้องการเช่าเพื่อเริ่มจอง</div>
      <q-btn color="primary" label="ดูรถทั้งหมด" to="/" class="q-mt-md" />
    </q-card>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useRentalStore } from '@/stores/rental-store'

const store = useRentalStore()
const myBookings = computed(() =>
  store.bookings.filter((booking) => booking.username === store.currentUser?.username),
)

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
