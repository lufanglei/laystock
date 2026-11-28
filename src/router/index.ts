import { createRouter, createWebHashHistory } from "vue-router";
import HomeView from "@/views/HomeView.vue";
import SettingsView from "@/views/SettingsView.vue";
import AboutView from "@/views/AboutView.vue";

/**
 * Route table for the shell. Future business modules (quotes, watchlist,
 * charts, order entry) should be registered here as lazy routes.
 */
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "home", component: HomeView, meta: { title: "概览" } },
    {
      path: "/settings",
      name: "settings",
      component: SettingsView,
      meta: { title: "设置" },
    },
    {
      path: "/about",
      name: "about",
      component: AboutView,
      meta: { title: "关于" },
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});
