<template>
  <q-page class="relative-position q-pa-md">
    <q-img
      class="absolute-full"
      src="/images/bike-rental-background.jpg"
      alt="กลุ่มผู้ขับขี่และรถบิ๊กไบค์"
      :img-style="{ filter: 'brightness(0.45)' }"
    />
    <q-card
      flat
      bordered
      class="relative-position q-pa-sm q-mx-auto q-my-md"
      style="width: 440px; max-width: 90vw"
    >
      <q-card-section class="q-py-sm">
        <div class="text-h5">เข้าสู่ระบบ</div>
        <div class="text-grey-7 q-mt-sm">เลือกรูปแบบบัญชีเพื่อเข้าสู่ระบบ</div>
      </q-card-section>

      <q-card-section class="q-pt-none q-pb-sm">
        <q-btn-toggle
          v-model="role"
          spread
          no-caps
          unelevated
          toggle-color="primary"
          :options="roleOptions"
          class="full-width"
        />
      </q-card-section>

      <q-card-section class="q-pt-none q-pb-sm">
        <q-form class="q-gutter-md" @submit.prevent="onLogin">
          <q-input
            v-model="username"
            outlined
            label="ชื่อผู้ใช้"
            autocomplete="username"
            :rules="[(value) => Boolean(value) || 'กรุณากรอกชื่อผู้ใช้']"
          >
            <template #prepend><q-icon name="person" /></template>
          </q-input>
          <q-input
            v-model="password"
            outlined
            type="password"
            label="รหัสผ่าน"
            autocomplete="current-password"
            :rules="[(value) => Boolean(value) || 'กรุณากรอกรหัสผ่าน']"
          >
            <template #prepend><q-icon name="lock" /></template>
          </q-input>
          <q-banner v-if="errorMessage" class="bg-red-1 text-negative">
            {{ errorMessage }}
          </q-banner>
          <q-btn
            type="submit"
            color="primary"
            label="เข้าสู่ระบบ"
            class="full-width"
            :loading="loading"
          />
        </q-form>
      </q-card-section>

      <q-card-section class="q-py-sm">
        <q-banner dense class="bg-blue-1 text-primary">
          <div class="text-weight-bold">บัญชีสำหรับทดลองระบบ</div>
          ลูกค้า: <code>customer</code> / <code>123456</code><br />
          แอดมิน: <code>admin</code> / <code>123456</code>
        </q-banner>
      </q-card-section>

      <q-card-actions>
        <q-btn flat no-caps color="primary" label="กลับไปหน้าร้าน" icon="arrow_back" to="/" />
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useRentalStore } from '@/stores/rental-store'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const store = useRentalStore()
const role = ref(route.query.role === 'admin' ? 'admin' : 'customer')
const username = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')
const roleOptions = [
  { label: 'ลูกค้าทั่วไป', value: 'customer', icon: 'person' },
  { label: 'แอดมิน', value: 'admin', icon: 'admin_panel_settings' },
]

async function onLogin() {
  loading.value = true
  errorMessage.value = ''
  try {
    store.login(username.value.trim(), password.value, role.value)
    $q.notify({ type: 'positive', message: `ยินดีต้อนรับ ${store.currentUser.name}` })
    const destination =
      typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
        ? route.query.redirect
        : role.value === 'admin'
          ? '/admin'
          : '/'
    await router.push(destination)
  } catch (error) {
    errorMessage.value = error.message || 'เข้าสู่ระบบไม่สำเร็จ'
  } finally {
    loading.value = false
  }
}
</script>
