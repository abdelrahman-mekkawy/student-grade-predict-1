"use client";

import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";

export default function RegisterPage() {
  // 1. تعريف المخازن لحفظ البيانات
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  // 2. وظيفة إرسال البيانات لسوبابيز
  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // فحص بسيط قبل الإرسال
    if (password !== confirmPassword) {
      alert("كلمتا المرور غير متطابقتين!");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          display_name: username,
          role: "student",
        },
      },
    });

    if (error) {
      alert("حدث خطأ: " + error.message);
    } else {
      alert("تم إنشاء الحساب بنجاح! راجع بريدك الإلكتروني للتفعيل.");
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 py-12 px-4">
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-8">
        <h1 className="text-2xl font-bold text-center mb-2 text-black">إنشاء حساب جديد</h1>
        <p className="text-gray-600 text-center mb-6">قم بإنشاء حساب للوصول إلى النظام</p>

        <form onSubmit={handleRegister} className="space-y-5">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium mb-2 text-black">اسم المستخدم</label>
            <input
              type="text"
              required
              placeholder="أدخل اسم المستخدم"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium mb-2 text-black">البريد الإلكتروني</label>
            <input
              type="email"
              required
              placeholder="أدخل البريد الإلكتروني"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium mb-2 text-black">كلمة المرور</label>
            <input
              type="password"
              required
              placeholder="أدخل كلمة المرور"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium mb-2 text-black">تأكيد كلمة المرور</label>
            <input
              type="password"
              required
              placeholder="أعد إدخال كلمة المرور"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition disabled:bg-gray-400"
          >
            {loading ? "جاري المعالجة..." : "إنشاء الحساب"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          لديك حساب بالفعل؟{" "}
          <Link href="/" className="text-blue-600 font-medium hover:underline">
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </main>
  );
}