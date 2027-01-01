'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Product } from '@/lib/types';
import { initialProducts } from '@/lib/seed-data';
import { buildProduct3DModel, getProduct3DParts, Product3DRuntimePart } from '@/lib/product-3d-parts';
import {
  ArrowLeft,
  Layers,
  RotateCcw,
  Play,
  Pause,
  ShoppingBag,
  Check,
  Sparkles,
  Move3d,
  Maximize2,
  Ruler,
  Package,
} from 'lucide-react';

interface Product3DInspectorProps {
  productId: string;
}

interface PinScreenPos {
  id: string;
  index: number;
  x: number;
  y: number;
  visible: boolean;
}

export default function Product3DInspector({ productId }: Product3DInspectorProps) {
  const [productsList, setProductsList] = useState<Product[]>(initialProducts);
  const [product, setProduct] = useState<Product>(
    () => initialProducts.find((p) => p.id === productId) || initialProducts[0]
  );
  const partsList = getProduct3DParts(product.id, product.categorySlug);
  const [selectedPartId, setSelectedPartId] = useState<string>(() => partsList[0]?.id || '');
  const [explodeAmount, setExplodeAmount] = useState<number>(0); // 0 to 1
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isAdded, setIsAdded] = useState<boolean>(false);
  const [cartCount, setCartCount] = useState<number>(0);
  const [pinPositions, setPinPositions] = useState<PinScreenPos[]>([]);
  const [webglReady, setWebglReady] = useState<boolean>(true);

  const stageRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const runtimeRef = useRef<{
    parts: Product3DRuntimePart[];
    defaultDistance: number;
    centerY: number;
  } | null>(null);

  const explodeTargetRef = useRef<number>(0);
  const explodeCurrentRef = useRef<number>(0);
  const autoRotateRef = useRef<boolean>(true);
  const activePart = partsList.find((p) => p.id === selectedPartId) || partsList[0] || null;
  const selectedPartRef = useRef<string>(activePart?.id || '');

  useEffect(() => {
    explodeTargetRef.current = explodeAmount;
  }, [explodeAmount]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    selectedPartRef.current = activePart?.id || '';
  }, [activePart?.id]);

  // Sync catalog products & cart badge
  useEffect(() => {
    let active = true;
    const t = setTimeout(() => {
      try {
        const savedCart = JSON.parse(localStorage.getItem('hatke_cart') || '[]');
        if (active && Array.isArray(savedCart)) {
          setCartCount(savedCart.reduce((s: number, it: { quantity?: number }) => s + (it.quantity || 1), 0));
        }
      } catch {
        // ignore
      }
    }, 0);

    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.products?.length) return;
        setProductsList(data.products);
        const match = data.products.find((p: Product) => p.id === productId);
        if (match) setProduct(match);
      })
      .catch(() => {});

    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [productId]);

  // Build & animate Three.js Interactive Product Stage
  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    const w = Math.max(container.clientWidth || 640, 320);
    const h = Math.max(container.clientHeight || 480, 340);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      const t = setTimeout(() => setWebglReady(false), 0);
      return () => clearTimeout(t);
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.72;

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 50);
    cameraRef.current = camera;

    const built = buildProduct3DModel(product.id, product.categorySlug);
    runtimeRef.current = {
      parts: built.parts,
      defaultDistance: built.defaultDistance,
      centerY: built.centerY,
    };
    scene.add(built.root);

    camera.position.set(built.defaultDistance * 0.72, built.centerY + built.defaultDistance * 0.42, built.defaultDistance * 0.84);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, built.centerY, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 1.9;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.minPolarAngle = 0.25;
    controls.update();
    controlsRef.current = controls;

    // Warm Shokh Studio Lighting + Ground Contact Shadow
    const hemi = new THREE.HemisphereLight(0xfff9ee, 0xd8cdb8, 0.7);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 1.95);
    keyLight.position.set(3.4, 5.2, 4.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -2.4;
    keyLight.shadow.camera.right = 2.4;
    keyLight.shadow.camera.top = 2.4;
    keyLight.shadow.camera.bottom = -2.4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf4a62a, 0.65);
    rimLight.position.set(-3.5, 2.2, -3.2);
    scene.add(rimLight);

    const floorGeo = new THREE.CircleGeometry(2.6, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.14 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -1.12;
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle concentric inspection plinth ring
    const ringGeo = new THREE.RingGeometry(1.18, 1.22, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x1f5c3a, transparent: true, opacity: 0.18, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = -1.115;
    scene.add(ring);

    // Click mesh selection via Raycaster (ignoring orbit drags)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.root.children, true);
      if (hits.length > 0) {
        const hitPart = hits[0].object.userData?.partId;
        if (hitPart) {
          setSelectedPartId(hitPart);
          setAutoRotate(false);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const ro = new ResizeObserver(() => {
      const nw = Math.max(container.clientWidth || 640, 320);
      const nh = Math.max(container.clientHeight || 480, 340);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    const tmpV = new THREE.Vector3();
    let rafId = 0;
    let lastPinSync = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);

      // Smoothly interpolate exploded part offsets
      explodeCurrentRef.current += (explodeTargetRef.current - explodeCurrentRef.current) * 0.14;
      const ex = explodeCurrentRef.current;

      const curSelected = selectedPartRef.current;
      const pulse = 0.22 + 0.08 * Math.sin(now * 0.005);

      for (const part of built.parts) {
        part.group.position.copy(part.basePos).addScaledVector(part.explodeVec, ex);
        const isSel = part.spec.id === curSelected;
        for (const m of part.meshes) {
          const mat = m.material as THREE.MeshStandardMaterial;
          if (mat && 'emissive' in mat) {
            if (isSel) {
              mat.emissive.setHex(0xf4a62a);
              mat.emissiveIntensity = pulse;
            } else {
              mat.emissive.setHex(0x000000);
              mat.emissiveIntensity = 0;
            }
          }
        }
      }

      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 1.45;
      controls.update();
      renderer.render(scene, camera);

      // Sync projected screen coordinates for numbered 3D part pins at ~30fps
      if (now - lastPinSync > 32) {
        lastPinSync = now;
        const cw = container.clientWidth;
        const ch = container.clientHeight;
        const nextPins: PinScreenPos[] = built.parts.map((part, idx) => {
          tmpV.copy(part.pinLocal).addScaledVector(part.explodeVec, ex);
          built.root.localToWorld(tmpV);
          tmpV.project(camera);
          return {
            id: part.spec.id,
            index: idx + 1,
            x: (tmpV.x * 0.5 + 0.5) * cw,
            y: (-tmpV.y * 0.5 + 0.5) * ch,
            visible: tmpV.z > -1 && tmpV.z < 1,
          };
        });
        setPinPositions(nextPins);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [product.id, product.categorySlug]);

  const handleResetView = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    const rt = runtimeRef.current;
    if (!cam || !ctrl || !rt) return;
    cam.position.set(rt.defaultDistance * 0.72, rt.centerY + rt.defaultDistance * 0.42, rt.defaultDistance * 0.84);
    ctrl.target.set(0, rt.centerY, 0);
    ctrl.update();
    setExplodeAmount(0);
    setAutoRotate(true);
  };

  const handleAddToCart = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('hatke_cart') || '[]');
      const cart = Array.isArray(saved) ? saved : [];
      const idx = cart.findIndex((i: { product: { id: string } }) => i.product?.id === product.id);
      if (idx >= 0) {
        cart[idx].quantity = (cart[idx].quantity || 1) + 1;
      } else {
        cart.push({ product, quantity: 1 });
      }
      localStorage.setItem('hatke_cart', JSON.stringify(cart));
      setCartCount(cart.reduce((s: number, it: { quantity?: number }) => s + (it.quantity || 1), 0));
    } catch {
      // ignore
    }
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] font-hatke-body flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#F6F2E9]/95 backdrop-blur-md border-b-2 border-[#111827] px-3 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/#products"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFFFF] hover:bg-[#F4A62A] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] text-xs font-black text-[#1A1410] transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back to Store</span>
            </Link>

            <Link href="/" className="hidden sm:flex items-center gap-2 shrink-0">
              <img src="/brand/k-symbol-mango.png" alt="Shokh" className="w-8 h-8 rounded-lg object-contain" />
              <span className="font-hatke-title font-extrabold text-2xl leading-none tracking-[-0.02em] text-[#1F5C3A]">Shokh</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F5C3A] text-white border-2 border-[#111827] text-[11px] font-black uppercase tracking-wider">
              <Move3d className="w-3.5 h-3.5 text-[#F4A62A]" />
              <span>Interactive 3D Parts Lab</span>
            </span>

            <button
              type="button"
              onClick={handleAddToCart}
              className={`px-4 py-2 rounded-full border-2 border-[#111827] shadow-[2px_2px_0px_#111827] text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                isAdded ? 'bg-[#1F5C3A] text-white' : 'bg-[#F4A62A] hover:bg-[#E0921B] text-[#1A1410]'
              }`}
            >
              {isAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
              <span>
                {isAdded ? 'Added to Cart!' : `Add ₹${product.price.toLocaleString('en-IN')}`}
              </span>
              {cartCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[#111827] text-[#F4A62A] text-[10px]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Inspector Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Title & Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1F5C3A] text-white text-[11px] font-black uppercase tracking-wider border-2 border-[#111827] shadow-[2px_2px_0px_#111827] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#F4A62A]" />
              <span>{product.category} • 3D Model &amp; Parts Inspection</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black font-hatke-title text-[#1A1410]">
              {product.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#1A1410]/75 font-medium mt-1 max-w-2xl">
              Drag to orbit 360°, scroll or pinch to zoom, use <strong className="text-[#1F5C3A]">Explode Parts</strong> to separate inner layers, and click any numbered pin or mesh to inspect material and craft details.
            </p>
          </div>

          {/* Switch between catalog products directly */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {productsList.map((item) => (
              <Link
                key={item.id}
                href={`/inspect/${item.id}`}
                className={`px-3 py-1.5 rounded-full text-xs font-black border-2 border-[#111827] whitespace-nowrap transition-all ${
                  item.id === product.id
                    ? 'bg-[#F4A62A] text-[#1A1410] shadow-[2px_2px_0px_#111827]'
                    : 'bg-[#FFFFFF] text-[#1A1410] hover:bg-[#FCE3B0]'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Live Three.js 3D Stage */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="relative h-[380px] sm:h-[490px] rounded-3xl bg-[#FFFFFF] border-3 border-[#111827] shadow-[6px_6px_0px_#111827] overflow-hidden select-none">
              {/* Studio Subtle Radial Pattern */}
              <div className="absolute inset-0 bg-[radial-gradient(#F4A62A_1px,transparent_1px)] [background-size:18px_18px] opacity-15 pointer-events-none" />

              {webglReady ? (
                <div ref={stageRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                  <img src={product.image} alt={product.name} className="w-56 h-56 object-contain mb-4" />
                  <p className="text-sm font-bold text-[#1A1410]">
                    WebGL 3D view is unavailable on this browser context — explore every craft part specification alongside.
                  </p>
                </div>
              )}

              {/* Live Projected Floating Numbered Part Pins */}
              {pinPositions.map((pin) =>
                pin.visible ? (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => {
                      setSelectedPartId(pin.id);
                      setAutoRotate(false);
                    }}
                    style={{
                      left: `${pin.x}px`,
                      top: `${pin.y}px`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    aria-label={`Inspect part ${pin.index}`}
                    className={`absolute z-10 w-7 h-7 rounded-full border-2 border-[#111827] text-xs font-black flex items-center justify-center transition-transform cursor-pointer ${
                      selectedPartId === pin.id
                        ? 'bg-[#1F5C3A] text-white scale-125 shadow-[2px_2px_0px_#111827]'
                        : 'bg-[#F4A62A] text-[#1A1410] hover:scale-110 shadow-sm'
                    }`}
                  >
                    {pin.index}
                  </button>
                ) : null
              )}

              {/* Top-left Mode Badge */}
              <div className="absolute top-3.5 left-3.5 pointer-events-none px-3 py-1 rounded-full bg-[#F6F2E9]/90 border-2 border-[#111827] text-[10px] font-black text-[#1A1410] uppercase tracking-wider flex items-center gap-1.5">
                <Maximize2 className="w-3 h-3 text-[#1F5C3A]" />
                <span>{explodeAmount > 0.15 ? 'Exploded Assembly' : 'Assembled View'}</span>
              </div>
            </div>

            {/* 3D Controls Bar: Auto-Spin, Explode Toggle, Explode Slider, Reset */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FFFFFF] border-2 border-[#111827] shadow-[4px_4px_0px_#111827] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExplodeAmount((v) => (v > 0.5 ? 0 : 1))}
                  className={`px-3.5 py-2 rounded-xl border-2 border-[#111827] text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                    explodeAmount > 0.5
                      ? 'bg-[#1F5C3A] text-white shadow-[2px_2px_0px_#111827]'
                      : 'bg-[#F4A62A] text-[#1A1410] shadow-[2px_2px_0px_#111827]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{explodeAmount > 0.5 ? 'Assemble Parts' : 'Explode Parts'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`px-3 py-2 rounded-xl border-2 border-[#111827] text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                    autoRotate ? 'bg-[#D5E6B5] text-[#1A1410]' : 'bg-[#F6F2E9] text-[#1A1410]'
                  }`}
                >
                  {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{autoRotate ? 'Pause Spin' : 'Auto Spin'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetView}
                  className="px-3 py-2 rounded-xl bg-[#F6F2E9] hover:bg-[#FCE3B0] border-2 border-[#111827] text-xs font-black flex items-center gap-1 cursor-pointer"
                  title="Reset 3D Camera & Assembly"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#1F5C3A]" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5 flex-1 min-w-[180px] max-w-xs">
                <span className="text-[11px] font-black uppercase text-[#1A1410]/75 whitespace-nowrap">
                  Separate: {Math.round(explodeAmount * 100)}%
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={explodeAmount}
                  onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                  aria-label="Explode assembly slider"
                  className="w-full accent-[#1F5C3A] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Right 5 cols: Active Part Details + Complete Parts Inventory */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Active Selected Part Detail Card */}
            {activePart && (
              <div className="p-5 sm:p-6 rounded-3xl bg-[#FFFFFF] border-3 border-[#111827] shadow-[5px_5px_0px_#111827]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F5C3A] text-white text-[11px] font-black uppercase tracking-wider">
                    Part {partsList.findIndex((p) => p.id === activePart.id) + 1} of {partsList.length}
                  </span>
                  <span
                    className="w-5 h-5 rounded-full border-2 border-[#111827]"
                    style={{ backgroundColor: activePart.swatch }}
                    title={activePart.material}
                  />
                </div>

                <h2 className="text-xl sm:text-2xl font-black font-hatke-title text-[#1A1410] mb-2">
                  {activePart.name}
                </h2>
                <p className="text-xs sm:text-sm text-[#1A1410]/80 leading-relaxed mb-4">
                  {activePart.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-[#F6F2E9] border-2 border-[#111827]">
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase text-[#1F5C3A] mb-0.5">
                      <Package className="w-3 h-3" />
                      <span>Material</span>
                    </span>
                    <span className="text-xs font-bold text-[#1A1410]">{activePart.material}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F6F2E9] border-2 border-[#111827]">
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase text-[#1F5C3A] mb-0.5">
                      <Ruler className="w-3 h-3" />
                      <span>Dimensions</span>
                    </span>
                    <span className="text-xs font-bold text-[#1A1410]">{activePart.dimensions}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Complete Clickable Parts List */}
            <div className="p-5 rounded-3xl bg-[#FFFFFF] border-3 border-[#111827] shadow-[5px_5px_0px_#111827]">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#1A1410] mb-3 flex items-center justify-between">
                <span>All Parts in {product.name}</span>
                <span className="text-[11px] font-bold text-[#1F5C3A]">{partsList.length} components</span>
              </h3>

              <div className="space-y-2.5">
                {partsList.map((part, idx) => {
                  const isSel = activePart?.id === part.id;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => {
                        setSelectedPartId(part.id);
                        setAutoRotate(false);
                      }}
                      className={`w-full text-left p-3 rounded-2xl border-2 border-[#111827] transition-all flex items-start gap-3 cursor-pointer ${
                        isSel
                          ? 'bg-[#FCE3B0] shadow-[3px_3px_0px_#111827] -translate-y-0.5'
                          : 'bg-[#F6F2E9] hover:bg-[#FFFFFF]'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full border-2 border-[#111827] text-xs font-black flex items-center justify-center shrink-0 mt-0.5 ${
                          isSel ? 'bg-[#1F5C3A] text-white' : 'bg-[#F4A62A] text-[#1A1410]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-black text-[#1A1410] truncate">
                            {part.name}
                          </span>
                          <span className="text-[10px] font-bold text-[#1F5C3A] shrink-0">
                            {part.dimensions}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#1A1410]/70 line-clamp-1 mt-0.5">
                          {part.material}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
