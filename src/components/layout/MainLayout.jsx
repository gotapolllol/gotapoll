//src/components/layout/MainLayout.jsx

import Header from "./Header";
import Footer from "./Footer";

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="min-h-[calc(100vh-64px)]">
        {children}
      </main>

      <Footer />
    </div>
  );
};

export default MainLayout;