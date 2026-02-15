"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function EditTagPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const id = params.id;
  const [tag_name, setTagName] = useState("");

  useEffect(() => {
    fetchTag();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchTag = async () => {
    const result = await axios.get(`/api/tag/${id}`);
    setTagName(result.data.tag_name);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await axios.put(`/api/tag/${id}`, { tag_name });
    router.push("/");
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="flex justify-between items-center mb-3">
        <h1 className="text-2xl">Edit Tag</h1>
        <Link href="/" className="btn btn-sm">Back</Link>
      </div>

      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-900">ID</label>
          <input type="text" value={id} disabled className="input input-bordered w-full" />
        </div>

        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-900">tag_name</label>
          <input
            type="text"
            className="input input-bordered input-primary w-full"
            value={tag_name}
            onChange={(e) => setTagName(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary w-full">
          Update
        </button>
      </form>
    </div>
  );
}
