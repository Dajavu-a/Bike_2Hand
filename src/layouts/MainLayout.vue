<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="เมนู" @click="toggleLeftDrawer" />
        <q-toolbar-title>Sandee Comp | ระบบเช่ารถ</q-toolbar-title>
        <q-btn
          v-if="store.currentUser"
          flat
          no-caps
          icon="logout"
          label="ออกจากระบบ"
          @click="logout"
        />
        <q-btn v-else flat no-caps icon="login" label="เข้าสู่ระบบ" to="/login" />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list padding>
        <q-item-label header>เมนูหลัก</q-item-label>
        <q-item clickable to="/">
          <q-item-section avatar><q-icon name="two_wheeler" /></q-item-section>
          <q-item-section>เลือกรถ</q-item-section>
        </q-item>
        <q-item v-if="store.currentUser?.role === 'customer'" clickable to="/my-bookings">
          <q-item-section avatar><q-icon name="event" /></q-item-section>
          <q-item-section>การจองของฉัน</q-item-section>
        </q-item>
        <q-item v-if="store.currentUser?.role === 'admin'" clickable to="/admin">
          <q-item-section avatar><q-icon name="admin_panel_settings" /></q-item-section>
          <q-item-section>จัดการร้าน</q-item-section>
        </q-item>

        <q-separator class="q-my-sm" />
        <q-item-label header>บัญชีผู้ใช้</q-item-label>
        <q-item v-if="store.currentUser">
          <q-item-section avatar><q-icon name="account_circle" /></q-item-section>
          <q-item-section>
            <q-item-label>{{ store.currentUser.name }}</q-item-label>
            <q-item-label caption>{{
              store.currentUser.role === 'admin' ? 'ผู้ดูแลระบบ' : 'ลูกค้า'
            }}</q-item-label>
          </q-item-section>
        </q-item>
        <q-item v-if="!store.currentUser" clickable to="/login">
          <q-item-section avatar><q-icon name="login" /></q-item-section>
          <q-item-section>เข้าสู่ระบบ</q-item-section>
        </q-item>
        <q-item v-else clickable @click="logout">
          <q-item-section avatar><q-icon name="logout" /></q-item-section>
          <q-item-section>ออกจากระบบ</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <q-banner v-if="store.apiError" class="bg-red-1 text-negative q-ma-md">
        {{ store.apiError }}
        <template #action>
          <q-btn flat color="negative" label="ลองอีกครั้ง" @click="retryLoad" />
        </template>
      </q-banner>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useRentalStore } from '@/stores/rental-store'

const router = useRouter()
const $q = useQuasar()
const store = useRentalStore()
const leftDrawerOpen = ref(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

function logout() {
  store.logout()
  $q.notify({ type: 'info', message: 'ออกจากระบบแล้ว' })
  router.push('/')
}

async function retryLoad() {
  try {
    await store.loadData()
  } catch (error) {
    $q.notify({ type: 'negative', message: error.message })
  }
}

onMounted(async () => {
  try {
    await store.loadData()
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: 'เชื่อมต่อฐานข้อมูลไม่สำเร็จ',
      caption: error.message,
    })
  }
})
</script>
