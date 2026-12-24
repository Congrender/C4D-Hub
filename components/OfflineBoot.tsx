"use client";
import { useEffect } from "react";
import { start } from "@/lib/offline";
export default function OfflineBoot() { useEffect(() => { const t = setTimeout(start, 1500); return () => clearTimeout(t); }, []); return null; }
