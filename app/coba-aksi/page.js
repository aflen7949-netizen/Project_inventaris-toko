export default function CobaAksi() {
  async function sapa(formData) {
    "use server";
    console.log("Di SERVER:", formData.get("nama"));
  }

  return (
    <form action={sapa} className="space-x-2 p-6">
      <input name="nama" className="rounded border px-2 py-1" />
      <button className="rounded bg-teal-700 px-3 py-1 text-white">
        Kirim
      </button>
    </form>
  );
}