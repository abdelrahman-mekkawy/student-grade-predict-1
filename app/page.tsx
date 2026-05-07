"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // لإضافة حالة تحميل بسيطة
  const router = useRouter();

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    // 1. عملية تسجيل الدخول الأساسية (Auth)
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      alert("الإيميل أو الباسورد غلط ❌");
      setLoading(false);
      return;
    }

    // 2. إذا نجح الدخول، نجلب الـ role الخاص بالمستخدم من جدول profiles
    const user = authData.user;
    
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError) {
      console.error("Error fetching role:", profileError.message);
      router.push("/homepage"); // تحويل احتياطي لو حصل مشكلة في جلب الدور
      return;
    }

    // 3. التوجيه بناءً على الدور (Role)
    if (profile.role === "admin") {
      router.push("/adminDashboard"); // يروح لداشبورد الإدارة
    } else {
      router.push("/homepage"); // يروح لصفحة الطالب
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-8">

        <h1 className="text-2xl font-bold text-center mb-2 text-black">
          نظام التنبؤ المبكر بالتعثر الدراسي
        </h1>

        <p className="text-gray-600 text-center mb-6">
          سجل الدخول للوصول إلى حسابك
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2 text-black">
              البريد الإلكتروني
            </label>
            <input
              type="email"
              placeholder="أدخل البريد الإلكتروني"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-black"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-black">
              كلمة المرور
            </label>
            <input
              type="password"
              placeholder="أدخل كلمة المرور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-black"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {loading ? "جاري التحقق..." : "تسجيل الدخول"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          ليس لديك حساب؟{" "}
          <Link href="/register" className="text-green-600 font-medium">
            إنشاء حساب
          </Link>
        </p>
      </div>
    </main>
  );
}