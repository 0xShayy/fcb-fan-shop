import { Dialog, Transition, TransitionChild, DialogPanel, DialogTitle } from '@headlessui/react'
import { AlertTriangle } from 'lucide-react'
import Button from './Button'

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmText = 'Подтвердить', variant = 'danger', loading = false }) {
  return (
    <Transition show={isOpen}>
      <Dialog onClose={onClose} className="relative z-50">
        <TransitionChild
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
        </TransitionChild>

        <div className="fixed inset-0 flex w-screen items-center justify-center p-4">
          <TransitionChild
            enter="ease-out duration-200"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <DialogPanel className="max-w-md w-full rounded-xl bg-white p-6 shadow-xl border border-gray-100">
              <div className="flex items-start gap-4">
                <div className={`p-2 rounded-full ${variant === 'danger' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                  <AlertTriangle size={24} />
                </div>
                <div className="flex-1">
                  <DialogTitle className="text-lg font-semibold text-gray-900 mb-1">
                    {title}
                  </DialogTitle>
                  <p className="text-sm text-gray-500">
                    {message}
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-6 justify-end">
                <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
                  Отмена
                </Button>
                <Button 
                  type="button" 
                  variant={variant === 'danger' ? 'danger' : 'main'} 
                  onClick={onConfirm} 
                  disabled={loading}
                >
                  {loading ? 'Обработка...' : confirmText}
                </Button>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  )
}