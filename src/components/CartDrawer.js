"use client";

import { useCart } from "@/context/CartContext";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function CartAutoOpener() {
  const { setIsCartOpen } = useCart();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams && searchParams.get("openCart") === "true") {
      setIsCartOpen(true);
    }
  }, [searchParams, setIsCartOpen]);

  return null;
}

export default function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, cartTotal, cartCount, addToCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);
  const [deliveryOption, setDeliveryOption] = useState('clase'); // 'clase' | 'murcia' | 'domicilio'

  if (!isCartOpen) {
    return (
      <Suspense fallback={null}>
        <CartAutoOpener />
      </Suspense>
    );
  }

  const handleCheckout = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch("/api/cart-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          items: cart, 
          deliveryOption: hasPhysicalItems ? deliveryOption : undefined 
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else if (data.error) {
        if (res.status === 401 || data.error.toLowerCase().includes("iniciar sesión") || data.error.toLowerCase().includes("registrar")) {
          setCheckoutError("auth_required");
        } else {
          setCheckoutError(data.error);
        }
        setIsProcessing(false);
      }
    } catch (error) {
      console.error(error);
      setCheckoutError("Error al conectar con la pasarela de pago.");
      setIsProcessing(false);
    }
  };

  const hasPhysicalItems = cart.some(item => 
    item.type === 'printful_merch' || 
    item.type === 'physical_kit' || 
    item.type === 'gift_box' || 
    item.type === 'Caja Regalo Física' || 
    item.id === 'paquete_regalo'
  );

  const hasGiftCard = cart.some(item => item.id === 'regala_musicabalu');

  return (
    <>
      <Suspense fallback={null}>
        <CartAutoOpener />
      </Suspense>
      <div 
        style={{
          position: "fixed",
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          zIndex: 999,
          backdropFilter: "blur(2px)"
        }}
        onClick={() => setIsCartOpen(false)}
      />
      
      <div style={{
        position: "fixed",
        top: 0, right: 0, bottom: 0,
        width: "100%",
        maxWidth: "400px",
        backgroundColor: "white",
        zIndex: 1000,
        boxShadow: "-4px 0 15px rgba(0,0,0,0.1)",
        display: "flex",
        flexDirection: "column",
        animation: "slideInRight 0.3s ease forwards"
      }}>
        {/* Header */}
        <div style={{ padding: "20px", borderBottom: "1px solid var(--color-border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: "1.2rem", margin: 0, color: "var(--color-dark)" }}>Tu Carrito ({cartCount})</h2>
          <button 
            onClick={() => setIsCartOpen(false)}
            style={{ background: "none", border: "none", fontSize: "1.5rem", cursor: "pointer", color: "var(--color-text-light)" }}
          >
            ✖
          </button>
        </div>

        {/* Lista de productos */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", marginTop: "50px", color: "var(--color-text-light)" }}>
              <div style={{ fontSize: "3rem", marginBottom: "20px" }}>🛒</div>
              <p>Tu carrito está vacío.</p>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="btn btn-cyan" 
                style={{ marginTop: "20px" }}
              >
                Seguir comprando
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {cart.map((item) => (
                <div key={item.itemKey} style={{ display: "flex", gap: "15px", borderBottom: "1px solid var(--color-border)", paddingBottom: "15px" }}>
                  <div style={{ width: "80px", height: "80px", backgroundColor: "var(--color-bg-alt)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", position: "relative" }}>
                    {item.imageUrl ? (
                      <Image src={item.imageUrl.split(',')[0].trim()} alt={item.name} fill style={{ objectFit: "cover" }} />
                    ) : (
                      <span style={{ fontSize: "2rem" }}>{item.emoji}</span>
                    )}
                  </div>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: "0.95rem", color: "var(--color-dark)" }}>{item.name}</h4>
                      {Object.entries(item.metadata).map(([k, v]) => (
                        <div key={k} style={{ fontSize: "0.8rem", color: "var(--color-text-light)" }}>{k}: {v}</div>
                      ))}
                    </div>
                    
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px" }}>
                      {/* Control de Cantidad */}
                      <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--color-border)", borderRadius: "4px", overflow: "hidden" }}>
                        <button onClick={() => updateQuantity(item.itemKey, -1)} style={{ padding: "5px 10px", background: "var(--color-bg-alt)", border: "none", cursor: "pointer" }}>-</button>
                        <span style={{ padding: "5px 10px", fontSize: "0.9rem" }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.itemKey, 1)} style={{ padding: "5px 10px", background: "var(--color-bg-alt)", border: "none", cursor: "pointer" }}>+</button>
                      </div>
                      
                      <div style={{ fontWeight: "bold", color: "var(--color-dark)" }}>
                        {((item.price * item.quantity) / 100).toFixed(2)} €
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.itemKey)}
                    style={{ background: "none", border: "none", color: "red", cursor: "pointer", fontSize: "1.2rem", padding: "0 5px", alignSelf: "flex-start" }}
                  >
                    🗑️
                  </button>
                </div>
              ))}

              {/* Sugerencia Cross-sell: Regala Musicabalú */}
              {!hasGiftCard && (
                <div style={{
                  padding: "12px 14px",
                  backgroundColor: "#fdf2f8",
                  border: "1.5px dashed #f472b6",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  marginTop: "8px"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "1.5rem" }}>🎁</span>
                    <div>
                      <strong style={{ color: "#9d174d", fontSize: "0.82rem", display: "block" }}>
                        ¿Quieres hacer otro regalo?
                      </strong>
                      <span style={{ color: "#64748b", fontSize: "0.74rem", display: "block", lineHeight: "1.25" }}>
                        Tarjeta Regalo Anual (39 €)
                      </span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                    <Link
                      href="/tienda/regala_musicabalu"
                      onClick={() => setIsCartOpen(false)}
                      style={{
                        padding: "5px 10px",
                        backgroundColor: "white",
                        color: "#db2777",
                        border: "1px solid #f472b6",
                        borderRadius: "14px",
                        fontSize: "0.72rem",
                        fontWeight: "700",
                        textDecoration: "none",
                        whiteSpace: "nowrap"
                      }}
                    >
                      Ver producto
                    </Link>
                    <button
                      type="button"
                      onClick={() => addToCart({
                        id: 'regala_musicabalu',
                        name: 'Regala Musicabalú · Tarjeta Regalo Anual',
                        price: 3900,
                        type: 'gift',
                        imageUrl: '/logos/png/rosa-corazon-01.png'
                      }, 1, {})}
                      style={{
                        padding: "5px 10px",
                        backgroundColor: "#db2777",
                        color: "white",
                        border: "none",
                        borderRadius: "14px",
                        fontSize: "0.72rem",
                        fontWeight: "bold",
                        cursor: "pointer",
                        whiteSpace: "nowrap"
                      }}
                    >
                      + Añadir
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer del Carrito */}
        {cart.length > 0 && (
          <div style={{ padding: "20px", borderTop: "1px solid var(--color-border)", backgroundColor: "var(--color-bg-alt)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "1.1rem", fontWeight: "bold" }}>
              <span>Subtotal:</span>
              <span>{(cartTotal / 100).toFixed(2)} €</span>
            </div>
            
            {hasPhysicalItems && (
              <div style={{ backgroundColor: "white", padding: "12px", borderRadius: "10px", border: "1.5px solid var(--color-border)", marginBottom: "15px" }}>
                <span style={{ fontSize: "0.84rem", fontWeight: "800", color: "#0f172a", display: "block", marginBottom: "8px" }}>
                  📍 Elige método de entrega:
                </span>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {/* Opción 1: Recoger en clase */}
                  <label style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "8px",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    backgroundColor: deliveryOption === 'clase' ? "#f0fdf4" : "transparent",
                    border: deliveryOption === 'clase' ? "1.5px solid #86efac" : "1px solid #e2e8f0",
                    cursor: "pointer",
                    transition: "all 0.15s ease"
                  }}>
                    <input
                      type="radio"
                      name="deliveryOption"
                      value="clase"
                      checked={deliveryOption === 'clase'}
                      onChange={() => setDeliveryOption('clase')}
                      style={{ marginTop: "3px" }}
                    />
                    <div style={{ fontSize: "0.8rem", lineHeight: "1.35" }}>
                      <strong style={{ color: "#166534" }}>Recoger en clase (0 €)</strong>
                      <span style={{ display: "block", color: "#15803d", fontSize: "0.75rem", marginTop: "2px" }}>
                        Para familias de clases presenciales. Te la entregamos directamente en mano en tu próxima sesión (no hace falta ni que nos escribas).
                      </span>
                    </div>
                  </label>

                  {/* Opción 2: Murcia (Punto acordado) */}
                  <label style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "8px",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    backgroundColor: deliveryOption === 'murcia' ? "#fffbeb" : "transparent",
                    border: deliveryOption === 'murcia' ? "1.5px solid #fde68a" : "1px solid #e2e8f0",
                    cursor: "pointer",
                    transition: "all 0.15s ease"
                  }}>
                    <input
                      type="radio"
                      name="deliveryOption"
                      value="murcia"
                      checked={deliveryOption === 'murcia'}
                      onChange={() => setDeliveryOption('murcia')}
                      style={{ marginTop: "3px" }}
                    />
                    <div style={{ fontSize: "0.8rem", lineHeight: "1.35" }}>
                      <strong style={{ color: "#92400e" }}>Murcia · Punto acordado (0 €)</strong>
                      <span style={{ display: "block", color: "#78350f", fontSize: "0.75rem", marginTop: "2px" }}>
                        Punto de encuentro a convenir en Murcia ciudad.
                      </span>
                    </div>
                  </label>

                  {/* Mensaje de aviso si selecciona Murcia (Punto acordado) */}
                  {deliveryOption === 'murcia' && (
                    <div style={{
                      backgroundColor: "#fff7ed",
                      border: "1px solid #fed7aa",
                      borderRadius: "8px",
                      padding: "8px 10px",
                      fontSize: "0.75rem",
                      color: "#9a3412",
                      lineHeight: "1.4"
                    }}>
                      💬 <strong>Por favor:</strong> Escribe a <a href="mailto:hola@musicabalu.com" style={{ color: "#00B2E3", fontWeight: "bold" }}>hola@musicabalu.com</a> o al WhatsApp <a href="https://wa.me/34633715302" target="_blank" rel="noopener noreferrer" style={{ color: "#00B2E3", fontWeight: "bold" }}>633 715 302</a> para acordar un punto de recogida antes de realizar tu compra. Si ya lo hemos hablado, ¡puedes finalizar tu compra tranquilamente!
                    </div>
                  )}

                  {/* Opción 3: Envío a domicilio */}
                  <label style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "8px",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    backgroundColor: deliveryOption === 'domicilio' ? "#f8fafc" : "transparent",
                    border: deliveryOption === 'domicilio' ? "1.5px solid #cbd5e1" : "1px solid #e2e8f0",
                    cursor: "pointer",
                    transition: "all 0.15s ease"
                  }}>
                    <input
                      type="radio"
                      name="deliveryOption"
                      value="domicilio"
                      checked={deliveryOption === 'domicilio'}
                      onChange={() => setDeliveryOption('domicilio')}
                      style={{ marginTop: "3px" }}
                    />
                    <div style={{ fontSize: "0.8rem", lineHeight: "1.35" }}>
                      <strong style={{ color: "#1e293b" }}>
                        Envío a domicilio {cartTotal >= 5500 ? <span style={{ color: "#16a34a" }}>(GRATIS)</span> : "(+4,90 €)"}
                      </strong>
                      <span style={{ display: "block", color: "#64748b", fontSize: "0.75rem", marginTop: "2px" }}>
                        Toda España peninsular.
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            )}
            
            {checkoutError === 'auth_required' && (
              <div style={{ padding: "15px", marginBottom: "15px", backgroundColor: "var(--color-yellow)", border: "1px solid var(--color-border)", borderRadius: "8px", color: "var(--color-dark)", fontSize: "0.95rem", textAlign: "center", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
                <p style={{ marginBottom: "12px", fontWeight: "bold" }}>Debes registrarte o iniciar sesión para poder comprar.</p>
                <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                  <Link href={`/login?callbackUrl=${encodeURIComponent('/tienda?openCart=true')}`} className="btn btn-dark" onClick={() => setIsCartOpen(false)} style={{ padding: "8px 15px", fontSize: "0.85rem", flex: 1 }}>
                    Entrar
                  </Link>
                  <Link href={`/login?callbackUrl=${encodeURIComponent('/tienda?openCart=true')}`} className="btn btn-cyan" onClick={() => setIsCartOpen(false)} style={{ padding: "8px 15px", fontSize: "0.85rem", flex: 1 }}>
                    Registrarse
                  </Link>
                </div>
              </div>
            )}
            {checkoutError && checkoutError !== 'auth_required' && (
              <div style={{ padding: "10px", marginBottom: "15px", backgroundColor: "#f8d7da", border: "1px solid #f5c6cb", borderRadius: "8px", color: "#721c24", fontSize: "0.9rem", textAlign: "center" }}>
                {checkoutError}
              </div>
            )}
            
            <button 
              onClick={handleCheckout}
              disabled={isProcessing}
              className="btn btn-dark" 
              style={{ width: "100%", padding: "15px", fontSize: "1.1rem" }}
            >
              {isProcessing ? "Procesando..." : "Finalizar Compra"}
            </button>
            <p style={{ margin: "12px 0 0", fontSize: "0.78rem", color: "#64748b", lineHeight: "1.45", textAlign: "center" }}>
              Al finalizar la compra aceptas nuestra{" "}
              <Link href="/legal/privacidad" target="_blank" style={{ color: "var(--color-cyan)", textDecoration: "underline" }}>
                Política de Privacidad
              </Link>
              . Recibirás por email tus accesos y las novedades semanales de la Comunidad (con opción de baja en 1 clic en cada correo).
            </p>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </>
  );
}
