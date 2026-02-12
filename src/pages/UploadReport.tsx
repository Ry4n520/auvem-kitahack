import { useState } from 'react';
import { Card } from '../components/Card';

type InputMode = 'file' | 'manual';

export function UploadReport() {
  const [mode, setMode] = useState<InputMode>('file');
  const [file, setFile] = useState<File | null>(null);
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      if (f.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setPreview(reader.result as string);
        reader.readAsDataURL(f);
      } else {
        setPreview(null);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setUploading(false);
    window.location.href = '/client/ai.html';
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-8">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900">
          Upload Report
        </h1>
        <p className="mt-2 text-base font-medium text-gray-600">
          Upload your blood test report or enter values manually. Your data is stored securely.
        </p>
      </div>

      <section>
        <h2 className="mb-6 font-serif text-xl font-bold text-gray-900">
          Report Input
        </h2>
        <div className="flex gap-2 rounded-xl border-2 border-gray-200 bg-white p-1.5">
          <button
            type="button"
            onClick={() => setMode('file')}
            className={`flex-1 rounded-lg px-4 py-3 text-sm font-bold transition-colors ${
              mode === 'file'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            Upload PDF / Image
          </button>
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`flex-1 rounded-lg px-4 py-3 text-sm font-bold transition-colors ${
              mode === 'manual'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            Manual Input
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="age" className="block text-sm font-bold text-gray-800">
                Age
              </label>
              <input
                id="age"
                type="number"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="mt-1 block w-full rounded-lg border-2 border-gray-200 px-3 py-2.5 font-medium text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              />
            </div>
            <div>
              <label htmlFor="gender" className="block text-sm font-bold text-gray-800">
                Gender
              </label>
              <select
                id="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="mt-1 block w-full rounded-lg border-2 border-gray-200 px-3 py-2.5 font-medium text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {mode === 'file' ? (
            <Card className="border-l-4 border-l-primary-500">
              <h3 className="font-serif text-lg font-bold text-gray-900">
                Blood test report (PDF or image)
              </h3>
              <div className="mt-4 flex items-center justify-center rounded-xl border-2 border-dashed border-gray-300 px-6 py-12 transition-colors hover:border-primary-400">
                <label className="cursor-pointer text-center">
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  {preview ? (
                    <img src={preview} alt="Preview" className="max-h-52 rounded-lg object-contain" />
                  ) : file ? (
                    <p className="font-medium text-gray-700">{file.name}</p>
                  ) : (
                    <p className="font-medium text-gray-500">Drag and drop or click to select</p>
                  )}
                </label>
              </div>
            </Card>
          ) : (
            <Card className="border-l-4 border-l-primary-500">
              <h3 className="font-serif text-lg font-bold text-gray-900">
                Manual entry
              </h3>
              <p className="mt-2 font-medium text-gray-600">
                Enter your blood values manually. Add common markers like cholesterol, glucose, vitamin D, etc.
              </p>
              <div className="mt-4 rounded-lg border-2 border-gray-200 bg-gray-50 p-4">
                <p className="text-sm font-medium text-gray-500">
                  Manual entry form coming soon. For now, upload a report.
                </p>
              </div>
            </Card>
          )}

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={uploading}
              className="rounded-lg bg-primary-600 px-6 py-3 font-bold text-white hover:bg-primary-700 disabled:opacity-50"
            >
              {uploading ? 'Analyzing...' : 'Preview & Analyze'}
            </button>
            <button
              type="button"
              className="rounded-lg border-2 border-gray-200 px-6 py-3 font-bold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </section>

      {uploading && (
        <Card className="border-l-4 border-l-accent-500 bg-accent-50/50">
          <h3 className="font-serif text-lg font-bold text-gray-900">
            Report analysis in progress
          </h3>
          <p className="mt-2 font-medium text-gray-700">
            Your report is being analyzed. Results will appear in Health Insights shortly.
          </p>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-primary-500" />
          </div>
        </Card>
      )}
    </div>
  );
}
