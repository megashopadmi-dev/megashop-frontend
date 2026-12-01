export default function ({ store, redirect, $auth }) {
    if ($auth.user !== null) {
      const { role } = $auth.user
      if (role !== 'cliente') {
        return redirect('/')
      }
    }
  }