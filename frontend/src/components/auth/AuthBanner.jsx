import logo from '../../assets/logo.svg'

export default function AuthBanner() {
  return (
    <div className="flex w-full bg-gradient-to-br from-fcb-blue via-fcb-blue to-fcb-red items-center justify-center relative overflow-hidden">
      <div className="text-center text-white relative z-10">
        <div className="mb-6">
          <img src={logo} alt="FCB" className="w-28 h-28 mx-auto" />
        </div>
        <h1 className="text-4xl font-bold mb-2">Barça Store</h1>
        <p className="text-lg text-white/70">Més que un club</p>
        <div className="mt-8 flex gap-2 justify-center">
          <div className="w-12 h-1 bg-fcb-gold rounded"></div>
          <div className="w-4 h-1 bg-fcb-red rounded"></div>
          <div className="w-4 h-1 bg-fcb-blue rounded border border-white/30"></div>
        </div>
      </div>
    </div>
  )
}
