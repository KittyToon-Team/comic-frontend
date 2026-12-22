import { createRouter, createWebHistory } from "vue-router";
import LoginPage from "../pages/auth/LoginPage.vue";
import ChapterReaderPage from "../pages/client/ChapterReader.vue";
import RegisterPage from "../pages/auth/RegisterPage.vue";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage.vue";
import HomePage from "../pages/client/HomePage.vue";
import StoryDetail from "../pages/client/StoryDetail.vue";
import ProfilePage from "../pages/client/ProfilePage.vue";
import TopupPage from "../pages/client/TopupPage.vue";
import StoryFilterPage from "../pages/client/StoryFilterPage.vue";
import AdminPage from "../pages/admin/AdminPage.vue";
import AdminDashboardPage from "../pages/admin/AdminDashboardPage.vue";
import StoryListPage from "../pages/admin/story/StoryListPage.vue";
import StoryFormPage from "../pages/admin/story/StoryFormPage.vue";
import ChapterListPage from "../pages/admin/story/ChapterListPage.vue";
import ChapterFormPage from "../pages/admin/story/ChapterFormPage.vue";
import AdminCategoryList from "../pages/admin/category/AdminCategoryList.vue";
import UserListPage from "../pages/admin/user/UserListPage.vue";

const routes = [
  {
    path: "/login",
    name: "Login",
    component: LoginPage,
  },
  {
    path: "/register",
    name: "Register",
    component: RegisterPage,
  },
  {
    path: "/forgot-password",
    name: "ForgotPassword",
    component: ForgotPasswordPage,
  },
  {
    path: "/",
    name: "Home",
    component: HomePage,
  },
  {
    path: "/home/:id",
    name: "UserHome",
    component: HomePage,
    meta: { requiresAuth: true },
  },
  {
    path: "/filter",
    name: "StoryFilter",
    component: StoryFilterPage,
  },
  {
    path: "/story/:id",
    name: "StoryDetail",
    component: StoryDetail,
  },
  {
    path: "/profile/:id",
    name: "Profile",
    component: ProfilePage,
    meta: { requiresAuth: true },
  },
  {
    path: "/topup",
    name: "Topup",
    component: TopupPage,
    meta: { requiresAuth: true },
  },
  {
    path: "/doc/:id",
    name: "ChapterReader",
    component: ChapterReaderPage,
    props: true,
  },
  {
    path: "/admin",
    component: AdminPage,
    meta: { requiresAdmin: true },
    children: [
      {
        path: "",
        name: "AdminDashboard",
        component: AdminDashboardPage,
      },
      {
        path: "stories",
        name: "AdminStoryList",
        component: StoryListPage,
      },
      {
        path: "stories/new",
        name: "AdminStoryNew",
        component: StoryFormPage,
      },
      {
        path: "stories/:id/edit",
        name: "AdminStoryEdit",
        component: StoryFormPage,
        props: true,
      },
      {
        path: "stories/:storyId/chapters",
        name: "AdminChapterList",
        component: ChapterListPage,
        props: true,
      },
      {
        path: "stories/:storyId/chapters/new",
        name: "AdminChapterNew",
        component: ChapterFormPage,
        props: true,
      },
      {
        path: "chapters/:id/edit",
        name: "AdminChapterEdit",
        component: ChapterFormPage,
        props: true,
      },
      {
        path: "categories",
        name: "AdminCategoryList",
        component: AdminCategoryList,
      },
      {
        path: "users",
        name: "AdminUserList",
        component: UserListPage,
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const raw = localStorage.getItem("currentUser");
  const user = raw ? JSON.parse(raw) : null;

  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!user) {
      return next({ name: "Login" });
    }
  }

  if (to.matched.some(record => record.meta.requiresAdmin)) {
    if (!user) {
      return next({ name: "Login" });
    }
    if (!["ADMIN", "ROLE_ADMIN"].includes(user.role)) {
      return next({ name: "Home" });
    }
  }

  // Admin vẫn dùng được các trang đọc truyện, nhưng không cần truy cập luồng nạp Point.
  if (to.name === "Topup" && ["ADMIN", "ROLE_ADMIN"].includes(user?.role)) {
    return next({ name: "Home" });
  }

  next();
});

export default router;
