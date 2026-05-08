import React, { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

// =========================
// SUPABASE READY SHOPIFY-STYLE TEMPLATE (FIXED ENV SAFETY)
// =========================

const fallbackImage = 'https://via.placeholder.com/400x300?text=No+Image'

// -------------------------
// SAFE ENV ACCESS (FIX FOR process ERROR)
// -------------------------
// SAFE ENV HANDLING (PRODUCTION SAFE)
const supabaseUrl = (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_SUPABASE_URL) || ''
const supabaseKey = (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_SUPABASE_ANON_KEY) || ''

const isSupabaseReady = Boolean(supabaseUrl && supabaseKey)

// Create safe client OR fallback stub (prevents crash in sandbox)
const supabase = isSupabaseReady
  ? createClient(supabaseUrl, supabaseKey)
  : {
      from: () => ({
        select: async () => ({ data: [], error: new Error('Supabase not configured') }),
        insert: async () => ({ error: new Error('Supabase not configured') })
      })
    }

function SafeImage({ src, alt, className }) {
  const [imgSrc, setImgSrc] = useState(src && typeof src === 'string' ? src : fallbackImage)

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={() => setImgSrc(fallbackImage)}
    />
  )
}

function Navbar({ cartCount }) {
  return (
    <div className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b">
      <div className="max-w-6xl mx-auto flex items-center justify-between p-4">
        <h1 className="text-xl font-bold tracking-tight">PaperNest</h1>

        <div className="flex items-center gap-6 text-sm font-medium">
          <a href="#" className="hover:text-black text-gray-600">Shop</a>
          <a href="#" className="hover:text-black text-gray-600">Admin</a>
          <div className="relative">
            🛒
            <span className="absolute -top-2 -right-3 bg-black text-white text-xs rounded-full px-2">
              {cartCount}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <div className="bg-gradient-to-r from-gray-900 to-gray-700 text-white rounded-3xl p-10 mb-10">
      <h2 className="text-4xl font-bold mb-3">Beautiful stationery for everyday ideas</h2>
      <p className="text-gray-200 mb-6">Minimal, premium, and ready to ship instantly.</p>
      <button className="bg-white text-black px-6 py-3 rounded-xl font-semibold hover:scale-105 transition">
        Shop Now
      </button>
    </div>
  )
}

function ProductCard({ product, addToCart }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition p-4 border">
      <SafeImage
        src={product.image}
        alt={product.name}
        className="h-48 w-full object-cover rounded-xl"
      />
      <h3 className="text-lg font-semibold mt-3">{product.name}</h3>
      <p className="text-gray-500">Premium stationery item</p>

      <div className="flex items-center justify-between mt-4">
        <p className="font-bold text-lg">£{product.price}</p>
        <button
          onClick={() => addToCart(product)}
          className="bg-black text-white px-4 py-2 rounded-xl hover:bg-gray-800"
        >
          Add
        </button>
      </div>
    </div>
  )
}

function StoreFrontExample({ cart, setCart }) {
  const [products, setProducts] = useState([])

  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    const { data } = await supabase.from('products').select('*')
    setProducts(data || [])
  }

  function addToCart(product) {
    setCart([...cart, product])
  }

  async function checkout() {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cart)
    })

    const data = await res.json()
    window.location.href = data.checkoutUrl
  }

  return (
    <div>
      <div className="grid md:grid-cols-3 gap-6">
        {products.map(p => (
          <ProductCard key={p.id} product={p} addToCart={addToCart} />
        ))}
      </div>

      <button
        onClick={checkout}
        className="mt-10 w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-semibold"
      >
        Checkout • {cart.length} items
      </button>
    </div>
  )
}

function AdminPage() {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [image, setImage] = useState('')
  const [products, setProducts] = useState([])

  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    const { data } = await supabase.from('products').select('*')
    setProducts(data || [])
  }

  async function addProduct() {
    if (!name || !price) return alert('Missing fields')

    await supabase.from('products').insert([
      {
        name,
        price,
        image: image || fallbackImage
      }
    ])

    setName('')
    setPrice('')
    setImage('')

    fetchProducts()
  }

  return (
    <div className="grid md:grid-cols-2 gap-10">
      <div className="space-y-3">
        <h3 className="text-xl font-bold">Add Product</h3>

        <input className="border p-3 w-full rounded-xl" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
        <input className="border p-3 w-full rounded-xl" placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} />
        <input className="border p-3 w-full rounded-xl" placeholder="Image URL" value={image} onChange={e => setImage(e.target.value)} />

        <button onClick={addProduct} className="bg-black text-white px-5 py-3 rounded-xl w-full">
          Add Product
        </button>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Live Products</h3>
        <div className="grid gap-4">
          {products.map(p => (
            <div key={p.id} className="bg-white border rounded-xl p-3 flex gap-4 items-center">
              <SafeImage src={p.image} alt={p.name} className="w-20 h-20 object-cover rounded-lg" />
              <div>
                <p className="font-semibold">{p.name}</p>
                <p className="text-gray-500">£{p.price}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function runTests() {
  return [
    { name: 'Env safe supabaseUrl', pass: typeof supabaseUrl === 'string' },
    { name: 'Env safe supabaseKey', pass: typeof supabaseKey === 'string' },
    { name: 'Store component exists', pass: typeof StoreFrontExample === 'function' },
    { name: 'Admin component exists', pass: typeof AdminPage === 'function' },
    { name: 'SafeImage exists', pass: typeof SafeImage === 'function' }
  ]
}

export default function StationeryStoreTemplate() {
  const [cart, setCart] = useState([])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar cartCount={cart.length} />

      <div className="max-w-6xl mx-auto p-6">
        <Hero />

        <h2 className="text-2xl font-bold mb-6">Shop Products</h2>
        <StoreFrontExample cart={cart} setCart={setCart} />

        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-6">Admin Panel</h2>
          <AdminPage />
        </div>
      </div>
    </div>
  )
}
