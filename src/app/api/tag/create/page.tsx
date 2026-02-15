"use client";

import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CreateTagPage() {
  const router = useRouter();
  const [tag_name, setTagName] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await axios.post("/api/tag", { tag_name });
    router.push("/");
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="flex justify-between items-center mb-3">
        <h1 className="text-2xl">Add New Tag</h1>
        <Link href="/" className="btn btn-sm">Back</Link>
      </div>

      <form onSubmit={onSubmit}>
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-900">tag_name</label>
          <input
            type="text"
            className="input input-bordered input-primary w-full"
            placeholder="Tag name..."
            value={tag_name}
            onChange={(e) => setTagName(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary w-full">
          Add Tag
        </button>
      </form>
    </div>
  );
}
