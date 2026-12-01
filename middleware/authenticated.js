export default function ({ app, store, redirect, $auth, route }) {
  app.router.beforeEach((to, from, next) => {
    console.log('auth.user', $auth.user)
    console.log('auth.user', $auth)
    if ($auth.user !== null) {
      const { role } = $auth.user
      console.log('role', role)
      if (role === 'admin') {
        console.log('rol', 'admin')
        console.log('to.path', to.path)
        if (to.path !== '/admin') {
          console.log('entro', 'entro a if admin')
          next()
        } else {
          console.log('no entro', 'no entro a if admin')
        }
      } else if (role === 'aliado') {
        console.log('rol', 'aliado')
        if (to.path !== '/allies')
          next({
            path: '/allies',
          })
      }
    } else if (to.matched.some((record) => record.meta.auth)) {
      next({
        path: '/login',
        query: {
          redirect: to.fullPath,
        },
      })
    } else {
      console.log('entro al else')
      next()
    }
  })
}
