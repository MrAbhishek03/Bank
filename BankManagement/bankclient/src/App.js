import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css';
import ProtectedRoute from './Components/store/ProtectedRoute';
import RoleBasedRoute from './Components/store/RoleBasedRoute';

import Navbar from './Components/Navbars';
import Login from './Components/login'
import Logout from './Components/Logout';
import UnknownHome from './Components/UnknownPages/Home';


// customer's import 
import CustomerDashboard from './Components/CustomerPages/CustomerDashboard'
import DummyHome from './Components/TelllerPages/dummyHome';
import AccountSummary from './Components/CustomerPages/AccountSummanry'
import Transaction from './Components/CustomerPages/Transuction';
import LoanRequestPage from './Components/CustomerPages/LoanRequest'

// Teller import
import AccountOpeningForm from "./Components/TelllerPages/AccountOpen"
import FundTransfer from './Components/TelllerPages/FundTransfer'
import WithdrawPage from './Components/TelllerPages/WithdrawPage'
import DepositPage from './Components/TelllerPages/dipositAmount'

// Manager import 
import ManagerDashboard from './Components/ManagerPages/Dashboard';
import UserManagement from './Components/ManagerPages/UserManagement'
import ManagerAllLoan from './Components/ManagerPages/AllLoans';
import ManagerUserManagement from './Components/ManagerPages/UserManagement';
import ManagerUserFullDetails from './Components/ManagerPages/UserFullDetails';

function App() {
  return (

    <>
      <BrowserRouter>
        <Navbar />
        <div className='pt-16'>
          <Routes>
            {/* PUBLIC ROUTES (Only when NOT logged in) */}
            <Route path="/login" element={<Login />} />
            <Route path="/home" element={<UnknownHome />} />            
            <Route path="/logout" element={<Logout />} />
            

            {/* customer's Route */}
            <Route path="/customer/dashboard" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["CUSTOMER"]}><CustomerDashboard /></RoleBasedRoute></ProtectedRoute>} />
            <Route path="/customer/accountsummary" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["CUSTOMER"]}><AccountSummary /></RoleBasedRoute></ProtectedRoute>} />
            <Route path="/customer/loan-request" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["CUSTOMER"]}><LoanRequestPage /></RoleBasedRoute></ProtectedRoute>} />
            <Route path="/customer/transaction" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["CUSTOMER"]}><Transaction /></RoleBasedRoute></ProtectedRoute>} />
            
            
            {/* Teller Route  */}
            <Route path="/Teller/dashboard" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["TELLER"]}><DummyHome /></RoleBasedRoute></ProtectedRoute>} />
            <Route path="/teller/accountopen" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["TELLER"]}><AccountOpeningForm /></RoleBasedRoute></ProtectedRoute>} />
            <Route path="/teller/fundtransfer" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["TELLER"]}><FundTransfer /></RoleBasedRoute></ProtectedRoute>} />
            <Route path="/teller/withdraw" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["TELLER"]}><WithdrawPage /></RoleBasedRoute></ProtectedRoute>} />
            <Route path="/teller/deposit" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["TELLER"]}><DepositPage /></RoleBasedRoute></ProtectedRoute>} />
            


            {/* Manager Route */}
            <Route path="/manager/dashboard" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["MANAGER"]}><ManagerDashboard /></RoleBasedRoute></ProtectedRoute>} />
            {/* <Route path="/manager/user-management" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["MANAGER"]}><UserManagement/></RoleBasedRoute></ProtectedRoute>} /> */}
            <Route path="/manager/all-loans" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["MANAGER"]}><ManagerAllLoan /></RoleBasedRoute></ProtectedRoute>} />
            <Route path="/manager/user-management" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["MANAGER"]}><ManagerUserManagement /></RoleBasedRoute></ProtectedRoute>} />
            <Route path="/manager/user-details/:id" element={<ProtectedRoute><RoleBasedRoute allowedRoles={["MANAGER"]}><ManagerUserFullDetails /></RoleBasedRoute></ProtectedRoute>} />
            

          </Routes>
        </div>
      </BrowserRouter>
    </>
  );
}

export default App;
