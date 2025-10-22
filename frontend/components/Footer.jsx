import React from 'react';

export default function Footer(){
  return (
    <footer className="bg-white border-t mt-8">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between gap-6">
          <div>
            <h3 className="text-lg font-semibold">OLXClone</h3>
            <p className="text-sm text-gray-500">Buy & sell near you</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <h4 className="font-semibold">Info</h4>
              <ul className="text-sm text-gray-600">
                <li>About OLXClone</li>
                <li>Help</li>
                <li>Contact</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">For Sellers</h4>
              <ul className="text-sm text-gray-600">
                <li>Post an ad</li>
                <li>Pricing</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">Legal</h4>
              <ul className="text-sm text-gray-600">
                <li>Terms</li>
                <li>Privacy</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">Follow</h4>
              <ul className="text-sm text-gray-600">
                <li>Twitter</li>
                <li>Facebook</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="text-center text-sm text-gray-500 mt-6">© {new Date().getFullYear()} OLXClone — Built with ❤️</div>
      </div>
    </footer>
  )
}
