<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import TitleBar from "@/components/TitleBar.vue";
import SideNav from "@/components/SideNav.vue";
import StatusBar from "@/components/StatusBar.vue";
import { useAppStore } from "@/stores/app";

const store = useAppStore();

onMounted(() => {
  // macOS draws its own traffic lights in the overlay title bar.
  document.body.classList.toggle(
    "platform-macos",
    /Mac|iPhone|iPad/.test(navigator.userAgent),
  );
  void store.bootstrap();
});

onUnmounted(() => store.dispose());
</script>

<template>
  <div class="app-shell">
    <TitleBar />
    <div class="shell-body">
      <SideNav />
      <main class="main-area">
        <div class="content">
          <RouterView />
        </div>
        <StatusBar />
      </main>
    </div>
  </div>
</template>
