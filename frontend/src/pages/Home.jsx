import vlad from '../assets/vlad.jpg'

export default function Home() {
  return (
    <div className="flex items-center justify-center gap-12 px-8 py-12 max-w-6xl mx-auto">
      <img
        src={vlad}
        alt="Лионель Месси"
        className="max-h-[80vh] shadow-2xl object-cover"
      />
      <div className="shrink-0">
        <p className="text-4xl font-extrabold leading-tight">
          Однажды Илья проколол <br />меня 21м пальцем
        </p>
        <p className="text-xl text-gray-500 leading-tight">
          Лионель Месси
        </p>
      </div>
    </div>
  )
}
