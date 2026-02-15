"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";
import Link from "next/link";

type Tag = { id: number; tag_name: string };

export default function ViewTagPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [data, setData] = useState<Tag | null>(null);

  useEffect(() => {
    fetchTag();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchTag = async () => {
    const result = await axios.get(`/api/tag/${id}`);
    setData(result.data);
  };

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <div className="flex justify-between items-center mb-3">
        <h1 className="text-2xl">View Tag</h1>
        <Link href="/" className="btn btn-sm">Back</Link>
      </div>

      <table className="table table-zebra">
        <thead>
          <tr>
            <th>ID</th>
            <th>tag_name</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{data?.id}</td>
            <td>{data?.tag_name}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
