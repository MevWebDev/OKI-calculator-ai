"use client";
import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    const fetchData = async () => {
      console.log(process.env.NEXT_PUBLIC_BACKEND_URL);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/wiktorek`,
      );
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }
      const data = await response.json();
      console.log(data);
    };
    fetchData();
  });
  return (
    <div>
      <p>Wiktor</p>
      <button onClick={() => alert("Wiktor gay")}>Click me!</button>
    </div>
  );
}
