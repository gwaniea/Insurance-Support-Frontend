import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import InsurancePlanView from '../views/insuranceplan/InsurancePlanView.vue';
import DetailInsurancePlanView from '../views/insuranceplan/DetailInsurancePlanView.vue';
import CreateInsurancePlanView from "@/views/insuranceplan/CreateInsurancePlanView.vue";
import UpdateInsurancePlanView from "@/views/insuranceplan/UpdateInsurancePlanView.vue";
import ClaimView from "@/views/claim/ClaimView.vue";
import ProcessClaimView from "@/views/claim/ProcessClaimView.vue";
import CreatePolicyView from "@/views/policy/CreatePolicyView.vue";
import PolicyView from "@/views/policy/PolicyView.vue";
import DetailPolicyView from "@/views/policy/DetailPolicyView.vue";
import DetailOrderedPlanView from "@/views/orderedplan/DetailOrderedPlanView.vue";
import CreateClaimView from "@/views/claim/CreateClaimView.vue";
import StatisticsView from "@/views/statistics/StatisticsView.vue";
import CreateSupportTicketView from '@/views/support/CreateSupportTicketView.vue'; // Sudah ada di upload
import SupportTicketListView from '@/views/support/SupportTicketListView.vue'; // File Baru
import SupportTicketDetailView from '@/views/support/SupportTicketDetailView.vue'; // File Baru
import LoginView from '@/views/auth/LoginView.vue';
import RegisterView from '@/views/auth/RegisterView.vue';
import LandingPageView from '../views/LandingPageView.vue';
import { isAuthenticated } from '@/lib/rbac.ts'
import { toast } from 'vue-sonner'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'login', component: LoginView },
    { path: '/register', name: 'register', component: RegisterView },
    // { path: '/', name: 'home', component: HomeView },

    // Support Ticket Routes (Accessible by ALL authenticated users)
    { path: '/support-tickets', name: 'support-list', component: SupportTicketListView },
    { path: '/support-tickets/:id', name: 'support-detail', component: SupportTicketDetailView },
    { path: '/support/create', name: 'create-support-ticket', component: CreateSupportTicketView },

    // Insurance Module Routes
    { path: '/insuranceplans', name: 'insuranceplan', component: InsurancePlanView },
    { path: '/insuranceplans/:id', name: 'insuranceplandetail', component: DetailInsurancePlanView },
    { path: '/insuranceplans/create', name: 'createinsuranceplan', component: CreateInsurancePlanView },
    { path: '/insuranceplans/:id/edit', name: 'updateinsuranceplan', component: UpdateInsurancePlanView },
    { path: '/claims', name: 'claim', component: ClaimView },
    { path: '/claims/:id/process', name: 'processclaim', component: ProcessClaimView },
    { path: '/policies/create', name: 'createpolicy', component: CreatePolicyView },
    { path: '/policies', name: 'policy', component: PolicyView },
    { path: '/policies/:id', name: 'policydetail', component: DetailPolicyView },
    { path: '/ordered-plans/:id', name: 'orderedplandetail', component: DetailOrderedPlanView },
    { path: '/ordered-plans/:id/claim', name: 'createclaim', component: CreateClaimView },
    { path: '/statistics', name: 'statistics', component: StatisticsView },
    { path: '/', name: 'landing', component: LandingPageView  },
    { path: '/dashboard', name: 'dashboard', component: HomeView },
  ],
})

router.beforeEach((to, from, next) => {
  // 1. Tambahkan '/' ke dalam publicPages agar Landing Page bisa diakses tanpa login
  const publicPages = ['/login', '/register', '/']; 
  const authRequired = !publicPages.includes(to.path);
  const loggedIn = isAuthenticated();

  // 2. Jika halaman butuh login (Dashboard, Support) tapi user belum login
  if (authRequired && !loggedIn) {
    // Simpan path yang ingin dituju agar nanti bisa redirect balik (opsional, tp UX bagus)
    toast.error('Silakan login untuk mengakses layanan Insurance.');
    return next('/login');
  }

  // 3. Jika user sudah login tapi mencoba akses Login/Register
  if (loggedIn && (to.path === '/login' || to.path === '/register')) {
    // Redirect ke Dashboard, bukan Landing Page, agar user langsung masuk aplikasi
    return next('/dashboard'); 
  }

  next();
});
export default router
