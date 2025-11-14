# Cross-Institutional Student Document Verification

A secure and efficient web application for cross-institutional student document verification. This system enables students to submit documents for verification when transferring between universities, while university administrators can review and verify these documents.

## Features

### For Students

- **Create Student Account**: Register with student ID and personal information
- **Upload Documents**: Submit documents for verification (transcripts, certificates, etc.)
- **Select Institutions**: Choose previous and new college/university from a predefined list
- **Track Status**: Monitor verification status (Pending, Verified, Rejected)
- **View History**: Access all previously submitted documents

### For University Administrators

- **Create Admin Account**: Register as a university administrator
- **Review Documents**: View all pending verification requests
- **Verify/Reject**: Approve or reject student documents
- **Filter Requests**: Filter documents by status
- **Dashboard Statistics**: View summary of total, pending, verified, and rejected documents
- **Institutional Information**: Associated with specific university

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **Storage**: Local Storage (client-side)
- **Authentication**: Custom authentication system

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm, yarn, pnpm, or bun package manager

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd cross
```

2. Install dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Default Test Credentials

### University Admin

- Username: `admin`
- Password: `password`
- University: MIT

### Students

- **Student 1**

  - Username: `student`
  - Password: `password`
  - Student ID: STU123456

- **Student 2**
  - Username: `student2`
  - Password: `pass123`
  - Student ID: STU789012

## Project Structure

```
cross/
├── app/
│   ├── components/
│   │   ├── AdminDashboard.js    # University admin interface
│   │   └── StudentDashboard.js   # Student interface
│   ├── context/
│   │   └── AuthContext.js        # Authentication provider
│   ├── data/
│   │   └── universities.js       # List of universities
│   ├── dashboard/
│   │   └── page.js              # Main dashboard page
│   ├── login/
│   │   └── page.js              # Login page
│   ├── register/
│   │   └── page.js              # Registration page
│   ├── globals.css              # Global styles
│   ├── layout.js                # Root layout
│   └── page.js                  # Home page (redirects to login)
├── public/                      # Static assets
└── README.md
```

## Adding Universities

To add more universities, edit the `app/data/universities.js` file:

```javascript
{
  id: 'univ-006',
  name: 'Your University Name',
  shortName: 'YUN',
  location: 'City, State',
  type: 'Public/Private',
  established: 2000,
}
```

## Features to Add (Future Enhancements)

- Backend API integration
- Database for persistent storage
- File upload to cloud storage
- Email notifications
- Document preview
- Advanced search and filtering
- Audit logs
- Multi-factor authentication
- Role-based permissions
- Bulk document processing

## License

This project is open source and available under the MIT License.

## Support

For issues and questions, please create an issue in the repository.
