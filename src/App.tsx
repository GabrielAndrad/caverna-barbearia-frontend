// @ts-nocheck

import React, { Component, Suspense } from 'react';
import { BrowserRouter } from 'react-router-dom';
// import Snowflakes from './components/Snowflakes';
import { SiteReleaseGate } from './pages/home/home/surprise-countdown';

const Router = React.lazy(() => import('./Router'));

class App extends Component<any, any> {
  render() {
    return (
      <BrowserRouter basename="/">
        {/* <Snowflakes /> */}
        <SiteReleaseGate>
          <Suspense fallback={
            <div className="quick-booking-loading">
              <div className="quick-booking-loading__icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <circle cx="6" cy="6" r="2.5" />
                  <circle cx="6" cy="18" r="2.5" />
                  <path d="M8.2 7.8L20 18M8.2 16.2L20 6" />
                </svg>
              </div>
              <strong>Aguarde</strong>
              <p>Carregando...</p>
            </div>
          }>
            <Router />
          </Suspense>
        </SiteReleaseGate>
      </BrowserRouter>
    );
  }
}

export default App;
