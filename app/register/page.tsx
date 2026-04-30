'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Register() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/user/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Gagal mendaftar akun');
      }

      router.push('/login');
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center px-6 py-12 lg:px-8 bg-gray-900">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-2xl/9 font-bold tracking-tight text-white">
          Daftar Akun Baru
        </h2>
        <p className="mt-2 text-center text-sm text-gray-400">
          Lengkapi data di bawah ini untuk mulai berbelanja
        </p>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-md">
        
        {error && (
          <div className="mb-6 rounded-md bg-red-500/10 border border-red-500/50 p-4">
            <p className="text-sm text-red-400 font-medium text-center">{error}</p>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          
          {/* Input Name */}
          <div>
            <label htmlFor="name" className="block text-sm/6 font-medium text-gray-100">Nama Lengkap</label>
            <div className="mt-2">
              <input 
                id="name" 
                name="name" 
                type="text" 
                required 
                value={formData.name}
                onChange={handleChange}
                className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6" 
              />
            </div>
          </div>

          {/* Input Username */}
          <div>
            <label htmlFor="username" className="block text-sm/6 font-medium text-gray-100">Username</label>
            <div className="mt-2">
              <input 
                id="username" 
                name="username" 
                type="text" 
                required 
                value={formData.username}
                onChange={handleChange}
                className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6" 
              />
            </div>
          </div>

          {/* Input Email */}
          <div>
            <label htmlFor="email" className="block text-sm/6 font-medium text-gray-100">Email Address</label>
            <div className="mt-2">
              <input 
                id="email" 
                name="email" 
                type="email" 
                required 
                value={formData.email}
                onChange={handleChange}
                className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6" 
              />
            </div>
          </div>

          {/* Input Phone */}
          <div>
            <label htmlFor="phone" className="block text-sm/6 font-medium text-gray-100">Nomor Telepon</label>
            <div className="mt-2">
              <input 
                id="phone" 
                name="phone" 
                type="tel" 
                required 
                value={formData.phone}
                onChange={handleChange}
                className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6" 
              />
            </div>
          </div>

          {/* Input Password */}
          <div>
            <label htmlFor="password" className="block text-sm/6 font-medium text-gray-100">Password</label>
            <div className="mt-2">
              <input 
                id="password" 
                name="password" 
                type="password" 
                required 
                value={formData.password}
                onChange={handleChange}
                className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6" 
              />
            </div>
          </div>

          <div className="pt-2">
            <button 
              type="submit" 
              disabled={isLoading}
              className={`flex w-full justify-center rounded-md px-3 py-2 text-sm/6 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 transition-colors ${
                isLoading ? 'bg-indigo-500/50 cursor-not-allowed' : 'bg-indigo-500 hover:bg-indigo-400'
              }`}
            >
              {isLoading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
            </button>
          </div>
        </form>

        <p className="mt-8 text-center text-sm/6 text-gray-400">
          Sudah memiliki akun?{' '}
          <Link href="/login" className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}