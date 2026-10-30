import React, { useState } from 'react'
import './index.scss'
import Home from './home'
import MyAccount from './MyAccount'

const Dashboard = () => {
  const [menu, setMenu] = useState<'home' | 'my-account'>('home')

  return (
    <div className="phone">
      <div key={menu} className="page-transition">
        {menu === 'home' && (
          <Home changeMenu={(nextMenu) => setMenu(nextMenu)} />
        )}
        {menu === 'my-account' && (
          <MyAccount changeMenu={(nextMenu) => setMenu(nextMenu)} />
        )}
      </div>
    </div>
  )
}

export default Dashboard
