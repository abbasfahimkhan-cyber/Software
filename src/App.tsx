import { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { 
  BookOpen, 
  LayoutDashboard, 
  Package, 
  Users, 
  LogOut, 
  Plus, 
  Search, 
  ArrowRightLeft, 
  TrendingUp, 
  AlertCircle,
  Menu,
  X,
  ChevronRight,
  BookMarked,
  History,
  Truck,
  GraduationCap,
  BarChart3,
  PieChart as PieChartIcon,
  BookPlus,
  ShieldCheck,
  Edit2,
  User,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  getDoc, 
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  orderBy,
  limit,
  runTransaction,
  where
} from 'firebase/firestore';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { auth, db } from './firebase';
import { cn } from './lib/utils';

// --- Types ---
interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  gradeLevel: string;
  totalStock: number;
  availableStock: number;
}

interface Arrival {
  id: string;
  bookId: string;
  quantityReceived: number;
  arrivalDate: Timestamp;
  supplier: string;
  bookTitle?: string;
}

interface Distribution {
  id: string;
  bookId: string;
  studentName: string;
  studentId: string;
  gradeLevel: string;
  classSection: string;
  distributionDate: Timestamp;
  quantity: number;
  bookTitle?: string;
}

interface UserProfile {
  uid: string;
  email: string;
  role: 'admin' | 'staff';
  displayName: string;
}

// --- Translations ---
const translations = {
  en: {
    dashboard: "Dashboard",
    inventory: "Inventory",
    arrivals: "Arrivals",
    distributions: "Distributions",
    students: "Students",
    systemOverview: "System Overview",
    realTimeAnalytics: "Real-time analytics for scholastic inventory.",
    addBook: "Add Book",
    issueBook: "Issue Book",
    totalBooks: "Total Books",
    totalStock: "Total Stock",
    distributed: "Distributed",
    available: "Available",
    stockByGrade: "Stock by Grade Level",
    inventoryHealth: "Inventory Health",
    recentArrivals: "Recent Arrivals",
    recentDistributions: "Recent Distributions",
    viewAll: "View All",
    registerBook: "Register Book",
    recordArrival: "Record Arrival",
    issueBooks: "Issue Books",
    searchStudent: "Search Student",
    distributionByClass: "Distribution by Class",
    totalDistributed: "Total Distributed",
    class: "Class",
    qty: "Qty",
    language: "Language",
    urdu: "اردو",
    english: "English",
    signOut: "Sign Out",
    welcome: "Welcome",
    pro: "Pro",
    live: "Live",
    inStock: "In Stock",
    searchInventory: "Search inventory...",
    bookInventory: "Book Inventory",
    manageResources: "Manage and track all school textbook resources.",
    bookTitle: "Book Title",
    author: "Author",
    grade: "Grade",
    stock: "Stock",
    actions: "Actions",
    newArrival: "New Book Arrival",
    studentName: "Student Name",
    studentId: "Student ID",
    gradeLevel: "Grade Level",
    classSection: "Class Section",
    confirmDistribution: "Confirm Distribution",
    newDistribution: "New Book Distribution",
    date: "Date",
    student: "Student",
    book: "Book",
    searchStudents: "Search students...",
    studentDirectory: "Student Directory",
    issuedBooks: "Issued Books",
    noBooksIssued: "No books issued yet.",
    initializing: "Initializing Scholastic System...",
    secureAccess: "Secure Enterprise Access",
    signInGoogle: "Sign in with Google",
    scholastic: "Scholastic",
    inventoryPro: "Inventory Pro",
  },
  ur: {
    dashboard: "ڈیش بورڈ",
    inventory: "انوینٹری",
    arrivals: "آمد",
    distributions: "تقسیم",
    students: "طلباء",
    systemOverview: "نظام کا جائزہ",
    realTimeAnalytics: "تعلیمی انوینٹری کے لیے ریئل ٹائم تجزیات۔",
    addBook: "کتاب شامل کریں",
    issueBook: "کتاب جاری کریں",
    totalBooks: "کل کتابیں",
    totalStock: "کل اسٹاک",
    distributed: "تقسیم شدہ",
    available: "دستیاب",
    stockByGrade: "گریڈ کی سطح کے لحاظ سے اسٹاک",
    inventoryHealth: "انوینٹری کی صحت",
    recentArrivals: "حالیہ آمد",
    recentDistributions: "حالیہ تقسیم",
    viewAll: "سب دیکھیں",
    registerBook: "کتاب رجسٹر کریں",
    recordArrival: "آمد ریکارڈ کریں",
    issueBooks: "کتابیں جاری کریں",
    searchStudent: "طالب علم تلاش کریں",
    distributionByClass: "کلاس کے لحاظ سے تقسیم",
    totalDistributed: "کل تقسیم شدہ",
    class: "کلاس",
    qty: "مقدار",
    language: "زبان",
    urdu: "اردو",
    english: "English",
    signOut: "لاگ آؤٹ",
    welcome: "خوش آمدید",
    pro: "پرو",
    live: "لائیو",
    inStock: "اسٹاک میں",
    searchInventory: "انوینٹری تلاش کریں...",
    bookInventory: "کتابوں کی انوینٹری",
    manageResources: "سکول کی تمام درسی کتابوں کے وسائل کا انتظام اور ٹریک کریں۔",
    bookTitle: "کتاب کا عنوان",
    author: "مصنف",
    grade: "گریڈ",
    stock: "اسٹاک",
    actions: "اقدامات",
    newArrival: "کتاب کی نئی آمد",
    studentName: "طالب علم کا نام",
    studentId: "طالب علم کی آئی ڈی",
    gradeLevel: "گریڈ کی سطح",
    classSection: "کلاس سیکشن",
    confirmDistribution: "تقسیم کی تصدیق کریں",
    newDistribution: "کتاب کی نئی تقسیم",
    date: "تاریخ",
    student: "طالب علم",
    book: "کتاب",
    searchStudents: "طلباء تلاش کریں...",
    studentDirectory: "طلباء کی ڈائرکٹری",
    issuedBooks: "جاری کردہ کتابیں",
    noBooksIssued: "ابھی تک کوئی کتاب جاری نہیں ہوئی۔",
    initializing: "سکالسٹک سسٹم شروع ہو رہا ہے...",
    secureAccess: "محفوظ انٹرپرائز رسائی",
    signInGoogle: "گوگل کے ساتھ سائن ان کریں",
    scholastic: "سکالسٹک",
    inventoryPro: "انوینٹری پرو",
  }
};

// --- Context ---
const LanguageContext = createContext<{
  lang: 'en' | 'ur';
  setLang: (lang: 'en' | 'ur') => void;
  t: any;
}>({
  lang: 'en',
  setLang: () => {},
  t: translations.en,
});

const useLanguage = () => useContext(LanguageContext);

const AuthContext = createContext<{
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}>({
  user: null,
  profile: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
});

const useAuth = () => useContext(AuthContext);

// --- Components ---

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children: React.ReactNode }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-bold text-slate-900">{title}</h3>
            <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>
          <div className="p-6 max-h-[80vh] overflow-y-auto">
            {children}
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const LoadingScreen = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-slate-50 z-50">
    <motion.div 
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ repeat: Infinity, duration: 1.5, repeatType: "reverse" }}
      className="flex flex-col items-center gap-4"
    >
      <BookOpen className="w-12 h-12 text-blue-600" />
      <p className="text-slate-600 font-medium animate-pulse">Initializing Scholastic System...</p>
    </motion.div>
  </div>
);

const SidebarLink = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => {
  const { lang } = useLanguage();
  return (
    <Link 
      to={to} 
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative",
        active 
          ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20 font-bold" 
          : "text-slate-400 hover:bg-slate-900 hover:text-white",
        lang === 'ur' && "flex-row-reverse text-right"
      )}
    >
      <Icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", active ? "text-white" : "text-slate-500 group-hover:text-slate-300")} />
      <span className="text-sm tracking-wide">{label}</span>
      {active && (
        <motion.div 
          layoutId="active-pill"
          className={cn("w-1.5 h-1.5 bg-white rounded-full", lang === 'ur' ? "mr-auto" : "ml-auto")}
        />
      )}
    </Link>
  );
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { profile, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { to: "/", icon: LayoutDashboard, label: t.dashboard },
    { to: "/inventory", icon: BookMarked, label: t.inventory },
    { to: "/arrivals", icon: History, label: t.arrivals },
    { to: "/distributions", icon: ArrowRightLeft, label: t.distributions },
    { to: "/students", icon: Users, label: t.students },
  ];

  return (
    <div className={cn("min-h-screen bg-slate-50 flex", lang === 'ur' ? "flex-row-reverse" : "flex-row")}>
      {/* Sidebar - Desktop */}
      <aside className={cn(
        "hidden lg:flex flex-col w-72 bg-slate-950 text-slate-300 p-8 sticky top-0 h-screen shadow-2xl",
        lang === 'ur' ? "border-l border-slate-800" : "border-r border-slate-800"
      )}>
        <div className={cn("flex items-center gap-3 mb-12 px-2", lang === 'ur' && "flex-row-reverse text-right")}>
          <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight leading-none">{t.scholastic}</h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">{t.inventoryPro}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <SidebarLink 
              key={item.to} 
              {...item} 
              active={location.pathname === item.to} 
            />
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-900 bg-slate-950/50">
          {/* Language Toggle */}
          <div className="mb-6">
            <button 
              onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500/50 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-brand-400 group-hover:bg-brand-500 group-hover:text-white transition-colors">
                  <Filter className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400 group-hover:text-white">{t.language}</span>
              </div>
              <span className="text-xs font-bold text-brand-500">{lang === 'en' ? 'English' : 'اردو'}</span>
            </button>
          </div>

          <div className={cn("flex items-center gap-3 mb-6 p-4 rounded-2xl bg-slate-900/50 border border-slate-800/50 shadow-inner", lang === 'ur' && "flex-row-reverse text-right")}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold shadow-lg">
              {profile?.displayName?.[0] || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate tracking-tight">{profile?.displayName}</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{profile?.role === 'admin' ? 'Admin' : 'Staff'}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
          >
            <LogOut className="w-4 h-4" />
            {t.signOut}
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-slate-200 z-40 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-blue-600" />
          <span className="font-bold text-slate-900">Scholastic</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-600">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/50 z-50 lg:hidden"
            />
            <motion.aside 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-80 bg-white z-50 lg:hidden flex flex-col p-6"
            >
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-3">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                  <span className="text-xl font-bold">Scholastic</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="flex-1 space-y-2">
                {navItems.map((item) => (
                  <SidebarLink 
                    key={item.to} 
                    {...item} 
                    active={location.pathname === item.to} 
                  />
                ))}
              </nav>
              <div className="mt-auto pt-6 border-t border-slate-100">
                <button 
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">{t.signOut}</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 lg:p-8 p-4 pt-20 lg:pt-8 overflow-x-hidden">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

// --- Pages ---

const Dashboard = () => {
  const { t, lang } = useLanguage();
  const [books, setBooks] = useState<Book[]>([]);
  const [recentArrivals, setRecentArrivals] = useState<Arrival[]>([]);
  const [recentDistributions, setRecentDistributions] = useState<Distribution[]>([]);
  const [classDistribution, setClassDistribution] = useState<{name: string, value: number}[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubBooks = onSnapshot(collection(db, 'books'), (snap) => {
      setBooks(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book)));
    });

    const qArrivals = query(collection(db, 'arrivals'), orderBy('arrivalDate', 'desc'), limit(5));
    const unsubArrivals = onSnapshot(qArrivals, (snap) => {
      setRecentArrivals(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Arrival)));
    });

    const qDistributions = query(collection(db, 'distributions'), orderBy('distributionDate', 'desc'), limit(5));
    const unsubDistributions = onSnapshot(qDistributions, (snap) => {
      setRecentDistributions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Distribution)));
      setLoading(false);
    });

    // Class-wise distribution summary
    const qAllDist = query(collection(db, 'distributions'));
    const unsubAllDist = onSnapshot(qAllDist, (snapshot) => {
      const dists = snapshot.docs.map(doc => doc.data() as Distribution);
      const grouped = dists.reduce((acc, dist) => {
        const key = `${dist.gradeLevel} ${dist.classSection}`;
        acc[key] = (acc[key] || 0) + dist.quantity;
        return acc;
      }, {} as Record<string, number>);
      
      const chartData = Object.entries(grouped)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
      
      setClassDistribution(chartData);
    });

    return () => {
      unsubBooks();
      unsubArrivals();
      unsubDistributions();
      unsubAllDist();
    };
  }, []);

  const totalStock = books.reduce((acc, book) => acc + book.totalStock, 0);
  const availableStock = books.reduce((acc, book) => acc + book.availableStock, 0);
  const distributedCount = totalStock - availableStock;

  const stats = [
    { label: t.totalBooks, value: books.length, icon: BookMarked, color: "text-brand-600", bg: "bg-brand-50" },
    { label: t.totalStock, value: totalStock, icon: Package, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: t.distributed, value: distributedCount, icon: ArrowRightLeft, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: t.available, value: availableStock, icon: TrendingUp, color: "text-amber-600", bg: "bg-amber-50" },
  ];

  // Chart Data
  const gradeData = books.reduce((acc, book) => {
    const grade = book.gradeLevel;
    const existing = acc.find(d => d.name === grade);
    if (existing) {
      existing.stock += book.availableStock;
    } else {
      acc.push({ name: grade, stock: book.availableStock });
    }
    return acc;
  }, [] as { name: string, stock: number }[]).sort((a, b) => {
    const numA = parseInt(a.name.replace(/\D/g, ''));
    const numB = parseInt(b.name.replace(/\D/g, ''));
    return numA - numB;
  });

  if (loading) return (
    <div className="animate-pulse space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 h-80 bg-white rounded-2xl border border-slate-200" />
        <div className="h-80 bg-white rounded-2xl border border-slate-200" />
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <header className={cn("flex flex-col md:flex-row md:items-center justify-between gap-4", lang === 'ur' && "md:flex-row-reverse text-right")}>
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">{t.dashboard}</h2>
          <p className="text-slate-500 mt-1 font-medium">{t.realTimeAnalytics}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/inventory" className="pro-button-primary">
            <Plus className="w-4 h-4" />
            {t.addBook}
          </Link>
          <Link to="/distributions" className="pro-button-secondary">
            <ArrowRightLeft className="w-4 h-4" />
            {t.issueBook}
          </Link>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300"
          >
            <div className={cn("flex items-center justify-between mb-4", lang === 'ur' && "flex-row-reverse")}>
              <div className={cn("p-2.5 rounded-xl", stat.bg, stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.live}</span>
            </div>
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1 font-mono">{stat.value.toLocaleString()}</h3>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className={cn("flex items-center justify-between mb-6", lang === 'ur' && "flex-row-reverse")}>
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-500" />
              {t.stockByGrade}
            </h3>
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-brand-500" />
              <div className="w-3 h-3 rounded-full bg-slate-200" />
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} 
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="stock" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className={cn("font-bold text-slate-900 mb-6 flex items-center gap-2", lang === 'ur' && "flex-row-reverse")}>
            <PieChartIcon className="w-5 h-5 text-purple-500" />
            {t.inventoryHealth}
          </h3>
          <div className="flex-1 flex flex-col items-center justify-center relative">
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: t.available, value: availableStock },
                      { name: t.distributed, value: distributedCount }
                    ]}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    <Cell fill="#6366f1" />
                    <Cell fill="#f1f5f9" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-slate-900">{Math.round((availableStock / (totalStock || 1)) * 100)}%</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.inStock}</span>
            </div>
          </div>
          <div className="space-y-3 mt-6">
            <div className={cn("flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100", lang === 'ur' && "flex-row-reverse")}>
              <div className={cn("flex items-center gap-2", lang === 'ur' && "flex-row-reverse")}>
                <div className="w-2 h-2 rounded-full bg-brand-500" />
                <span className="text-xs font-medium text-slate-600">{t.available}</span>
              </div>
              <span className="text-xs font-bold text-slate-900">{availableStock}</span>
            </div>
            <div className={cn("flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100", lang === 'ur' && "flex-row-reverse")}>
              <div className={cn("flex items-center gap-2", lang === 'ur' && "flex-row-reverse")}>
                <div className="w-2 h-2 rounded-full bg-slate-300" />
                <span className="text-xs font-medium text-slate-600">{t.distributed}</span>
              </div>
              <span className="text-xs font-bold text-slate-900">{distributedCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Class-wise Distribution & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Distribution by Class */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className={cn("p-6 border-b border-slate-100 flex items-center justify-between", lang === 'ur' && "flex-row-reverse")}>
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" />
              {t.distributionByClass}
            </h3>
            <span className="text-[10px] font-bold text-brand-600 bg-brand-50 px-2 py-1 rounded-full uppercase tracking-widest">
              {t.totalDistributed}: {distributedCount}
            </span>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {classDistribution.slice(0, 6).map((item, idx) => (
                <div key={item.name} className={cn("flex items-center gap-4", lang === 'ur' && "flex-row-reverse")}>
                  <div className="w-10 text-xs font-bold text-slate-400">#{idx + 1}</div>
                  <div className="flex-1">
                    <div className={cn("flex justify-between mb-1", lang === 'ur' && "flex-row-reverse")}>
                      <span className="text-xs font-bold text-slate-700">{t.class} {item.name}</span>
                      <span className="text-xs font-bold text-brand-600">{item.value} {t.qty}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(item.value / (distributedCount || 1)) * 100}%` }}
                        className="h-full bg-brand-500"
                      />
                    </div>
                  </div>
                </div>
              ))}
              {classDistribution.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm italic">
                  No distributions recorded yet.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Distributions */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className={cn("p-6 border-b border-slate-100 flex items-center justify-between", lang === 'ur' && "flex-row-reverse")}>
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <History className="w-5 h-5 text-emerald-500" />
              {t.recentDistributions}
            </h3>
            <Link to="/distributions" className="text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors flex items-center gap-1">
              {t.viewAll}
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentDistributions.map((dist, idx) => (
              <div key={idx} className={cn("p-4 hover:bg-slate-50 transition-colors flex items-center gap-4", lang === 'ur' && "flex-row-reverse text-right")}>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <ArrowRightLeft className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate tracking-tight">{dist.studentName}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{dist.bookTitle} • {dist.gradeLevel} {dist.classSection}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-900">+{dist.quantity}</p>
                  <p className="text-[10px] text-slate-400 font-medium">{dist.distributionDate.toDate().toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Arrivals */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <History className="w-5 h-5 text-brand-600" />
              Recent Arrivals
            </h3>
            <Link to="/arrivals" className="text-[10px] font-bold text-brand-600 hover:text-brand-700 uppercase tracking-widest">View All</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentArrivals.length > 0 ? recentArrivals.map((arrival) => (
              <div key={arrival.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">
                      {books.find(b => b.id === arrival.bookId)?.title || 'Unknown Book'}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono uppercase tracking-tight">
                      {arrival.arrivalDate.toDate().toLocaleDateString()} • {arrival.supplier || 'Direct'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center px-2 py-1 rounded-lg text-xs font-bold bg-brand-50 text-brand-700 font-mono">
                    +{arrival.quantityReceived}
                  </span>
                </div>
              </div>
            )) : (
              <div className="p-12 text-center text-slate-400 italic text-sm">No recent arrivals recorded.</div>
            )}
          </div>
        </section>

        {/* Recent Distributions */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-emerald-600" />
              Recent Distributions
            </h3>
            <Link to="/distributions" className="text-[10px] font-bold text-brand-600 hover:text-brand-700 uppercase tracking-widest">View All</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentDistributions.length > 0 ? recentDistributions.map((dist) => (
              <div key={dist.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{dist.studentName}</p>
                    <p className="text-[10px] text-slate-400 font-mono uppercase tracking-tight">
                      {books.find(b => b.id === dist.bookId)?.title || 'Book'} • {dist.gradeLevel}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center px-2 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 font-mono">
                    {dist.quantity} Issued
                  </span>
                </div>
              </div>
            )) : (
              <div className="p-12 text-center text-slate-400 italic text-sm">No recent distributions recorded.</div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

const Login = () => {
  const { login } = useAuth();
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 overflow-hidden relative">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full glass-card rounded-[2.5rem] p-12 text-center relative z-10 border border-white/10"
      >
        <div className="bg-brand-600 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-brand-500/40 transform -rotate-6">
          <GraduationCap className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">Scholastic</h1>
        <p className="text-slate-400 mb-12 font-medium">Advanced School Inventory Management</p>
        
        <button 
          onClick={login}
          className="w-full flex items-center justify-center gap-4 bg-white text-slate-900 py-4 rounded-2xl font-bold hover:bg-slate-50 transition-all active:scale-[0.98] shadow-xl shadow-black/20"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          Sign in with Google
        </button>
        
        <div className="mt-12 flex items-center gap-2 justify-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
          <ShieldCheck className="w-4 h-4 text-brand-500" />
          <span>Secure Enterprise Access</span>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const t = translations[lang];

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const userDoc = await getDoc(doc(db, 'users', u.uid));
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        } else {
          // Default to staff for new users, or admin for the specific email
          const isAdmin = u.email === "abbasfahimkhan@gmail.com";
          const newProfile: UserProfile = {
            uid: u.uid,
            email: u.email || '',
            role: isAdmin ? 'admin' : 'staff',
            displayName: u.displayName || 'User'
          };
          await setDoc(doc(db, 'users', u.uid), newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  if (loading) return <LoadingScreen />;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      <AuthContext.Provider value={{ user, profile, loading, login, logout }}>
        <Router>
          <AnimatePresence mode="wait">
            {!user ? (
              <Routes>
                <Route path="*" element={<Login />} />
              </Routes>
            ) : (
              <Layout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/inventory" element={<InventoryPage />} />
                  <Route path="/arrivals" element={<ArrivalsPage />} />
                  <Route path="/distributions" element={<DistributionsPage />} />
                  <Route path="/students" element={<StudentsPage />} />
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </Layout>
            )}
          </AnimatePresence>
        </Router>
      </AuthContext.Provider>
    </LanguageContext.Provider>
  );
}

// --- Placeholder Pages (To be implemented in next turn) ---
// --- Inventory Page ---
const InventoryPage = () => {
  const { t, lang } = useLanguage();
  const [books, setBooks] = useState<Book[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  useEffect(() => {
    return onSnapshot(collection(db, 'books'), (snap) => {
      setBooks(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book)));
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const bookData = {
      title: formData.get('title') as string,
      author: formData.get('author') as string,
      isbn: formData.get('isbn') as string,
      category: formData.get('category') as string,
      gradeLevel: formData.get('gradeLevel') as string,
      totalStock: Number(formData.get('totalStock')) || 0,
      availableStock: Number(formData.get('totalStock')) || 0,
    };

    try {
      if (editingBook) {
        const diff = bookData.totalStock - editingBook.totalStock;
        await updateDoc(doc(db, 'books', editingBook.id), {
          ...bookData,
          availableStock: editingBook.availableStock + diff
        });
      } else {
        await addDoc(collection(db, 'books'), bookData);
      }
      setIsModalOpen(false);
      setEditingBook(null);
    } catch (err) {
      console.error("Error saving book:", err);
    }
  };

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(search.toLowerCase()) || 
    b.author.toLowerCase().includes(search.toLowerCase()) ||
    (b.isbn && b.isbn.includes(search))
  );

  return (
    <div className="space-y-6">
      <div className={cn("flex flex-col md:flex-row md:items-center justify-between gap-4", lang === 'ur' && "md:flex-row-reverse text-right")}>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t.inventory}</h2>
          <p className="text-slate-500 text-sm font-medium">{t.manageInventory}</p>
        </div>
        <div className={cn("flex items-center gap-3", lang === 'ur' && "flex-row-reverse")}>
          <div className="relative">
            <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400", lang === 'ur' ? "right-3" : "left-3")} />
            <input 
              type="text" 
              placeholder={t.searchInventory} 
              className={cn("pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none w-64 transition-all", lang === 'ur' ? "pr-10 pl-4 text-right" : "pl-10 pr-4")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button 
            onClick={() => { setEditingBook(null); setIsModalOpen(true); }}
            className="pro-button-primary"
          >
            <Plus className="w-5 h-5" />
            {t.addBook}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className={cn("w-full text-left border-collapse", lang === 'ur' && "text-right")}>
            <thead>
              <tr className={cn("bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest border-b border-slate-100", lang === 'ur' && "flex-row-reverse")}>
                <th className="px-6 py-4">{t.bookDetails}</th>
                <th className="px-6 py-4">{t.gradeCategory}</th>
                <th className="px-6 py-4">{t.stockStatus}</th>
                <th className={cn("px-6 py-4", lang === 'ur' ? "text-left" : "text-right")}>{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBooks.map((book) => {
                const stockPercent = (book.availableStock / (book.totalStock || 1)) * 100;
                const isLow = stockPercent < 20;
                return (
                  <tr key={book.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className={cn("flex items-center gap-3", lang === 'ur' && "flex-row-reverse")}>
                        <div className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm",
                          isLow ? "bg-red-50 text-red-600" : "bg-brand-50 text-brand-600"
                        )}>
                          {book.title[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 leading-tight">{book.title}</p>
                          <p className="text-[10px] text-slate-400 font-mono uppercase mt-0.5">{book.isbn || 'NO ISBN'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={cn("flex flex-col gap-1", lang === 'ur' && "items-end")}>
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold uppercase tracking-wider w-fit">
                          {book.gradeLevel}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">{book.category}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-48">
                        <div className={cn("flex justify-between text-[10px] font-bold mb-1.5 uppercase tracking-wider", lang === 'ur' && "flex-row-reverse")}>
                          <span className={isLow ? "text-red-600" : "text-slate-500"}>
                            {book.availableStock} / {book.totalStock} {t.available}
                          </span>
                          <span className="text-slate-400 font-mono">{Math.round(stockPercent)}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${stockPercent}%` }}
                            className={cn(
                              "h-full transition-all duration-500",
                              isLow ? "bg-red-500" : "bg-brand-500"
                            )}
                          />
                        </div>
                      </div>
                    </td>
                    <td className={cn("px-6 py-4", lang === 'ur' ? "text-left" : "text-right")}>
                      <button 
                        onClick={() => { setEditingBook(book); setIsModalOpen(true); }}
                        className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingBook(null); }} title={editingBook ? t.editBook : t.addBook}>
        <form onSubmit={handleSubmit} className={cn("space-y-4", lang === 'ur' && "text-right")}>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Book Title</label>
              <input name="title" required defaultValue={editingBook?.title} className="pro-input" placeholder="e.g. Modern Physics" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Author</label>
              <input name="author" required defaultValue={editingBook?.author} className="pro-input" placeholder="e.g. Dr. Smith" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">ISBN / Code</label>
              <input name="isbn" defaultValue={editingBook?.isbn} className="pro-input font-mono" placeholder="978-..." />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Category</label>
              <input name="category" required defaultValue={editingBook?.category} className="pro-input" placeholder="e.g. Science" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Grade Level</label>
              <select name="gradeLevel" required defaultValue={editingBook?.gradeLevel} className="pro-input">
                {[...Array(10)].map((_, i) => (
                  <option key={i} value={`Grade ${i + 1}`}>Grade {i + 1}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Initial Stock</label>
              <input type="number" name="totalStock" required min="1" defaultValue={editingBook?.totalStock || 1} className="pro-input font-mono" />
            </div>
          </div>
          <button type="submit" className="w-full pro-button-primary py-4 mt-4">
            {editingBook ? "Update Inventory Record" : "Confirm System Entry"}
          </button>
        </form>
      </Modal>
    </div>
  );
};
// --- Arrivals Page ---
const ArrivalsPage = () => {
  const { t, lang } = useLanguage();
  const [arrivals, setArrivals] = useState<Arrival[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const unsubBooks = onSnapshot(collection(db, 'books'), (snap) => {
      setBooks(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book)));
    });
    const unsubArrivals = onSnapshot(query(collection(db, 'arrivals'), orderBy('arrivalDate', 'desc')), (snap) => {
      setArrivals(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Arrival)));
    });
    return () => { unsubBooks(); unsubArrivals(); };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const bookId = formData.get('bookId') as string;
    const qty = Number(formData.get('quantity'));

    try {
      await runTransaction(db, async (transaction) => {
        const bookRef = doc(db, 'books', bookId);
        const bookDoc = await transaction.get(bookRef);
        if (!bookDoc.exists()) throw "Book not found";

        const currentTotal = bookDoc.data().totalStock || 0;
        const currentAvailable = bookDoc.data().availableStock || 0;

        transaction.update(bookRef, {
          totalStock: currentTotal + qty,
          availableStock: currentAvailable + qty
        });

        transaction.set(doc(collection(db, 'arrivals')), {
          bookId,
          quantityReceived: qty,
          arrivalDate: Timestamp.now(),
          supplier: formData.get('supplier') as string
        });
      });
      setIsModalOpen(false);
    } catch (err) {
      console.error("Transaction failed:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div className={cn("flex items-center justify-between", lang === 'ur' && "flex-row-reverse text-right")}>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t.arrivals}</h2>
          <p className="text-slate-500 text-sm font-medium">{t.trackArrivals}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="pro-button-primary"
        >
          <Plus className="w-5 h-5" />
          {t.recordArrival}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest border-b border-slate-100">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Book Title</th>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4 text-right">Quantity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {arrivals.map((arrival) => (
                <tr key={arrival.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-xs text-slate-500 font-mono">
                    {arrival.arrivalDate.toDate().toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900 text-sm">
                      {books.find(b => b.id === arrival.bookId)?.title || 'Unknown Book'}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono uppercase">ID: {arrival.bookId}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium">{arrival.supplier || 'N/A'}</td>
                  <td className="px-6 py-4 text-right">
                    <span className="font-bold text-brand-600 font-mono">+{arrival.quantityReceived}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record New Arrival">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Book</label>
            <select name="bookId" required className="pro-input">
              <option value="">Choose a book...</option>
              {books.map(book => (
                <option key={book.id} value={book.id}>{book.title} ({book.gradeLevel})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Quantity Received</label>
              <input type="number" name="quantity" required min="1" className="pro-input font-mono" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Supplier / Source</label>
              <input name="supplier" className="pro-input" placeholder="e.g. Govt. Press" />
            </div>
          </div>
          <button type="submit" className="w-full pro-button-primary py-4 mt-4">
            Confirm System Update
          </button>
        </form>
      </Modal>
    </div>
  );
};
// --- Distributions Page ---
const DistributionsPage = () => {
  const { t, lang } = useLanguage();
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const unsubBooks = onSnapshot(collection(db, 'books'), (snap) => {
      setBooks(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book)));
    });
    const unsubDist = onSnapshot(query(collection(db, 'distributions'), orderBy('distributionDate', 'desc')), (snap) => {
      setDistributions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Distribution)));
    });
    return () => { unsubBooks(); unsubDist(); };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const bookId = formData.get('bookId') as string;
    const qty = Number(formData.get('quantity'));

    try {
      await runTransaction(db, async (transaction) => {
        const bookRef = doc(db, 'books', bookId);
        const bookDoc = await transaction.get(bookRef);
        if (!bookDoc.exists()) throw "Book not found";
        
        const available = bookDoc.data().availableStock || 0;
        if (available < qty) throw "Insufficient stock";

        transaction.update(bookRef, {
          availableStock: available - qty
        });

        transaction.set(doc(collection(db, 'distributions')), {
          bookId,
          studentName: formData.get('studentName') as string,
          studentId: formData.get('studentId') as string,
          gradeLevel: formData.get('gradeLevel') as string,
          classSection: formData.get('classSection') as string,
          distributionDate: Timestamp.now(),
          quantity: qty
        });
      });
      setIsModalOpen(false);
    } catch (err) {
      alert(err);
      console.error("Transaction failed:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div className={cn("flex items-center justify-between", lang === 'ur' && "flex-row-reverse text-right")}>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t.distributions}</h2>
          <p className="text-slate-500 text-sm font-medium">{t.recordDistributions}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="pro-button-primary bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100"
        >
          <Plus className="w-5 h-5" />
          {t.issueBook}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest border-b border-slate-100">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Book</th>
                <th className="px-6 py-4">Class</th>
                <th className="px-6 py-4 text-right">Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {distributions.map((dist) => (
                <tr key={dist.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-xs text-slate-500 font-mono">
                    {dist.distributionDate.toDate().toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900 text-sm">{dist.studentName}</p>
                    <p className="text-[10px] text-slate-400 font-mono uppercase">ID: {dist.studentId || 'N/A'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                    {books.find(b => b.id === dist.bookId)?.title || 'Unknown Book'}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold uppercase tracking-wider">
                      {dist.gradeLevel} {dist.classSection}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-emerald-600 font-mono">
                    {dist.quantity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Book Distribution">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Book</label>
            <select name="bookId" required className="pro-input">
              <option value="">Choose a book...</option>
              {books.filter(b => b.availableStock > 0).map(book => (
                <option key={book.id} value={book.id}>{book.title} (Avail: {book.availableStock})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Student Name</label>
              <input name="studentName" required className="pro-input" placeholder="Full Name" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Student ID</label>
              <input name="studentId" className="pro-input font-mono" placeholder="STU-..." />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Grade Level</label>
              <select name="gradeLevel" required className="pro-input">
                {[...Array(10)].map((_, i) => (
                  <option key={i} value={`Grade ${i + 1}`}>Grade {i + 1}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Class Section</label>
              <input name="classSection" placeholder="e.g. A, B" className="pro-input font-mono" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Quantity</label>
            <input type="number" name="quantity" required min="1" defaultValue="1" className="pro-input font-mono" />
          </div>
          <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-all mt-4 shadow-lg shadow-emerald-100">
            Confirm Distribution
          </button>
        </form>
      </Modal>
    </div>
  );
};
// --- Students Page ---
const StudentsPage = () => {
  const { t, lang } = useLanguage();
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    return onSnapshot(collection(db, 'distributions'), (snap) => {
      setDistributions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Distribution)));
    });
  }, []);

  const studentRecords = distributions.reduce((acc, dist) => {
    const key = dist.studentId || dist.studentName;
    if (!acc[key]) {
      acc[key] = {
        name: dist.studentName,
        id: dist.studentId,
        grade: dist.gradeLevel,
        section: dist.classSection,
        books: []
      };
    }
    acc[key].books.push(dist);
    return acc;
  }, {} as Record<string, any>);

  const filteredStudents = Object.values(studentRecords).filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    (s.id && s.id.includes(search))
  );

  return (
    <div className="space-y-8">
      <div className={cn(lang === 'ur' && "text-right")}>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t.students}</h2>
        <p className="text-slate-500 text-sm font-medium">{t.viewStudentHistory}</p>
      </div>

      <div className="relative">
        <Search className={cn("absolute top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400", lang === 'ur' ? "right-4" : "left-4")} />
        <input 
          type="text" 
          placeholder={t.searchStudents} 
          className={cn("w-full py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-500 outline-none transition-all shadow-sm", lang === 'ur' ? "pr-12 pl-4 text-right" : "pl-12 pr-4")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredStudents.map((student) => (
          <motion.div 
            key={student.id || student.name}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-600 font-bold text-xl border border-brand-100">
                  {student.name[0]}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-lg leading-tight">{student.name}</h4>
                  <p className="text-xs font-bold text-brand-500 uppercase tracking-widest mt-1">{student.grade} {student.section}</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] bg-slate-50 px-2 py-1 rounded-md">
                {student.id || 'No ID'}
              </span>
            </div>
            <div className="space-y-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <BookMarked className="w-3 h-3" />
                Books Issued
              </p>
              <div className="space-y-2">
                {student.books.map((b: any) => (
                  <div key={b.id} className="flex items-center justify-between text-sm bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                    <div className="flex flex-col">
                      <span className="text-slate-700 font-medium truncate max-w-[150px]">
                        ID: {b.bookId}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {b.distributionDate.toDate().toLocaleDateString()}
                      </span>
                    </div>
                    <span className="font-bold text-brand-600 bg-brand-50 px-2 py-1 rounded-lg font-mono">x{b.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
        {filteredStudents.length === 0 && (
          <div className="col-span-full py-20 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-400 font-medium">No student records found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
};
