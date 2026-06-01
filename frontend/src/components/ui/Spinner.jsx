import { Loader2 } from "lucide-react"

export default function Spinner() {
    return (
    <div className="flex flex-col items-center justify-center gap-3 p-4">
      <Loader2 className="animate-spin text-fcb-blue" size={40} /> 
      <span className="text-xs font-bold tracking-widest uppercase text-gray-400 animate-pulse">
        Загрузка данных...
      </span>
    </div>
  )
}

