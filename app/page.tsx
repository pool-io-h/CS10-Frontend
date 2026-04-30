'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Item {
  id: number;
  name: string;
  price: number;
  stock: number;
}

interface CartItem extends Item {
  quantity: number;
}

export default function CatalogPage() {
  const router = useRouter();
  
  const [items, setItems] = useState<Item[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckout, setIsCheckout] = useState(false);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await fetch('http://localhost:5000/items'); 
        const data = await res.json();

        const itemList = data.data || data.payload || data; 
        if (Array.isArray(itemList)) {
          setItems(itemList);
        }
      } catch (error) {
        console.error("Gagal mengambil data barang:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchItems();
  }, []);

  const addToCart = (item: Item) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => cartItem.id === item.id);
      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
  };

  const totalPrice = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return alert("Keranjang masih kosong!");
    
    const token = document.cookie
      .split('; ')
      .find(row => row.startsWith('token='))
      ?.split('=')[1];

    if (!token) {
      alert("Sesi Anda telah habis. Silakan login kembali.");
      router.push('/login');
      return;
    }

    setIsCheckout(true);

    try {
      const payloadBase64 = token.split('.')[1];
      const decodedPayload = JSON.parse(atob(payloadBase64));

      const userId = parseInt(decodedPayload.id || decodedPayload.userId);

      for (const item of cart) {
        const response = await fetch('http://localhost:5000/transaction/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            user_id: userId,
            item_id: item.id,
            quantity: item.quantity,
            description: `Pembelian ${item.name} via Web`
          }),
        });

        const responseData = await response.json();

        if (!response.ok) {
          console.error(`[DETAIL ERROR] Gagal memproses ${item.name}:`, responseData);
          alert(`Gagal membeli ${item.name}. Alasan: ${responseData.message || responseData.error || 'Ditolak Backend'}`);
          setIsCheckout(false);
          return; 
        }
      }

      alert("Checkout berhasil! Transaksi telah dicatat di Redis.");
      setCart([]); 
      
    } catch (error) {
      alert("Terjadi kesalahan koneksi ke server saat checkout.");
      console.error(error);
    } finally {
      setIsCheckout(false);
    }
  };

  const handleLogout = () => {
    document.cookie = 'token=; Max-Age=0; path=/';
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-8 bg-gray-800 p-4 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-indigo-400">Toko SBD Praktikum</h1>
        <button 
          onClick={handleLogout}
          className="bg-red-500/10 text-red-400 border border-red-500/50 px-4 py-2 rounded hover:bg-red-500/20 transition-colors"
        >
          Logout
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* BAGIAN KIRI: Daftar Barang (Katalog) */}
        <div className="flex-1">
          <h2 className="text-xl font-semibold mb-4 border-b border-gray-700 pb-2">Katalog Produk</h2>
          
          {isLoading ? (
            <p className="text-gray-400 animate-pulse">Memuat barang dari server...</p>
          ) : items.length === 0 ? (
            <p className="text-gray-400">Tidak ada barang yang tersedia di database.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {items.map((item) => (
                <div key={item.id} className="bg-gray-800 border border-gray-700 p-4 rounded-lg shadow-sm hover:border-indigo-500 transition-colors">
                  <div className="h-40 w-full bg-gray-700 rounded-md mb-4 overflow-hidden flex items-center justify-center relative">
                    <img 
                      src={`/images/${item.id}.jpg`} 
                      alt={item.name} 
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                  <h3 className="font-bold text-lg text-gray-100">{item.name}</h3>
                  <p className="text-indigo-400 font-semibold mt-1">Rp {item.price.toLocaleString('id-ID')}</p>
                  <p className="text-sm text-gray-400 mt-1">Stok: {item.stock}</p>
                  <button 
                    onClick={() => addToCart(item)}
                    className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded transition-colors"
                  >
                    Tambah ke Keranjang
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* BAGIAN KANAN: Keranjang Belanja */}
        <div className="lg:w-96">
          <div className="bg-gray-800 border border-gray-700 p-6 rounded-lg shadow-md sticky top-6">
            <h2 className="text-xl font-semibold mb-4 border-b border-gray-700 pb-2">Keranjang Anda</h2>
            
            {cart.length === 0 ? (
              <p className="text-gray-400 text-center py-6">Keranjang masih kosong.</p>
            ) : (
              <div className="space-y-4 mb-6 max-h-[50vh] overflow-y-auto pr-2">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center bg-gray-700 p-3 rounded">
                    <div>
                      <p className="font-semibold text-sm">{item.name}</p>
                      <p className="text-xs text-gray-400">Rp {item.price.toLocaleString('id-ID')} x {item.quantity}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-sm">Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-400 hover:text-red-300 font-bold"
                        title="Hapus barang"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-gray-700 pt-4 mt-auto">
              <div className="flex justify-between items-center mb-4 text-lg">
                <span className="font-semibold">Total:</span>
                <span className="font-bold text-indigo-400">Rp {totalPrice.toLocaleString('id-ID')}</span>
              </div>
              <button 
                onClick={handleCheckout}
                disabled={cart.length === 0 || isCheckout}
                className={`w-full py-3 rounded-lg font-bold transition-colors ${
                  cart.length === 0 
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                    : 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-500/20'
                }`}
              >
                {isCheckout ? 'Memproses...' : 'Checkout Sekarang'}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}