import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  Search,
  Building2,
  Grid3x3,
  List,
  ChevronDown,
  MapPin,
  Users,
  Calendar,
  DollarSign,
  ExternalLink,
  Loader2,
  AlertCircle,
  TrendingUp,
  Filter
} from 'lucide-react';
import './App.css';

// Use environment variable for API URL, fallback to local JSON in production
const API_URL = import.meta.env.VITE_API_URL ||
                (import.meta.env.MODE === 'production'
                  ? '/api/companies.json'
                  : 'http://localhost:3000/companies');

function App() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');

  // Sorting state
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  // Fetch companies from API
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        const response = await axios.get(API_URL);
        // Handle both formats: direct array from json-server and {companies: [...]} from static JSON
        const data = Array.isArray(response.data) ? response.data : response.data.companies;
        setCompanies(data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch companies. Please make sure the API server is running.');
        console.error('Error fetching companies:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  // Get unique industries and locations for filters
  const industries = useMemo(() => {
    return [...new Set(companies.map(c => c.industry))].sort();
  }, [companies]);

  const locations = useMemo(() => {
    return [...new Set(companies.map(c => c.location))].sort();
  }, [companies]);

  // Filter and sort companies
  const filteredAndSortedCompanies = useMemo(() => {
    let filtered = companies.filter(company => {
      const matchesSearch = company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          company.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesIndustry = !selectedIndustry || company.industry === selectedIndustry;
      const matchesLocation = !selectedLocation || company.location === selectedLocation;

      return matchesSearch && matchesIndustry && matchesLocation;
    });

    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    return filtered;
  }, [companies, searchTerm, selectedIndustry, selectedLocation, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedCompanies.length / itemsPerPage);
  const paginatedCompanies = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedCompanies.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedCompanies, currentPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedIndustry, selectedLocation, sortBy, sortOrder]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedIndustry('');
    setSelectedLocation('');
    setSortBy('name');
    setSortOrder('asc');
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-xl text-gray-600">Loading companies...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-8 max-w-md text-center">
          <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-900 mb-2">Error</h2>
          <p className="text-red-700 mb-4">{error}</p>
          <p className="text-sm text-red-600">
            Run: <code className="bg-red-100 px-2 py-1 rounded">npm run server</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-8 animate-fade-in">
          <div className="relative bg-white rounded-3xl shadow-xl p-8 border border-slate-200 overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100 rounded-full -translate-y-32 translate-x-32 opacity-50"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-100 rounded-full translate-y-24 -translate-x-24 opacity-50"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 bg-blue-600 rounded-2xl shadow-lg animate-float">
                    <Building2 className="w-8 h-8 text-white" />
                  </div>
                  <h1 className="text-4xl md:text-5xl font-bold text-slate-800">
                    Companies <span className="text-blue-600">Directory</span>
                  </h1>
                </div>
                <p className="text-slate-600 text-lg ml-16">
                  Explore <span className="font-semibold text-blue-600">{companies.length}</span> leading companies worldwide
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Filters Section */}
        <div className="glassmorphism rounded-3xl shadow-2xl p-6 mb-8 animate-slide-up border border-white">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Filter className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-slate-800">Filters & Search</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              />
            </div>

            {/* Industry Filter */}
            <div className="relative">
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all appearance-none bg-white cursor-pointer"
              >
                <option value="">All Industries</option>
                {industries.map(industry => (
                  <option key={industry} value={industry}>{industry}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>

            {/* Location Filter */}
            <div className="relative">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all appearance-none bg-white cursor-pointer"
              >
                <option value="">All Locations</option>
                {locations.map(location => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>

            {/* Sort By */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all appearance-none bg-white cursor-pointer"
              >
                <option value="name">Sort by Name</option>
                <option value="employees">Sort by Employees</option>
                <option value="founded">Sort by Founded Year</option>
                <option value="revenue">Sort by Revenue</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
          </div>

          {/* Filter Actions */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-200">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-medium shadow-lg hover:shadow-xl"
              >
                <TrendingUp className="w-4 h-4" />
                {sortOrder === 'asc' ? 'Ascending' : 'Descending'}
              </button>
              <button
                onClick={handleClearFilters}
                className="px-5 py-2.5 text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all font-medium"
              >
                Clear All
              </button>
            </div>

            {/* View Toggle */}
            <div className="flex items-center gap-2 bg-slate-200 rounded-xl p-1.5">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 rounded-lg transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white shadow-lg text-blue-600'
                    : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
                }`}
                title="Grid View"
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-2.5 rounded-lg transition-all ${
                  viewMode === 'table'
                    ? 'bg-white shadow-lg text-blue-600'
                    : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
                }`}
                title="Table View"
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-gray-600">
          Showing <span className="font-semibold text-gray-800">{paginatedCompanies.length}</span> of{' '}
          <span className="font-semibold text-gray-800">{filteredAndSortedCompanies.length}</span> companies
        </div>

        {/* Companies Display */}
        {filteredAndSortedCompanies.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Building2 className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No companies found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your filters</p>
            <button
              onClick={handleClearFilters}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Clear Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <GridView companies={paginatedCompanies} />
        ) : (
          <TableView companies={paginatedCompanies} />
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-5 py-2.5 rounded-xl bg-white border-2 border-slate-300 hover:border-blue-600 hover:text-blue-600 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-md"
            >
              Previous
            </button>

            <div className="flex gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                // Show first page, last page, current page, and pages around current
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-12 h-12 rounded-xl font-semibold transition-all ${
                        currentPage === page
                          ? 'bg-blue-600 text-white shadow-xl scale-110'
                          : 'bg-white border-2 border-slate-300 hover:border-blue-600 hover:text-blue-600 hover:bg-blue-50 shadow-md'
                      }`}
                    >
                      {page}
                    </button>
                  );
                } else if (
                  page === currentPage - 2 ||
                  page === currentPage + 2
                ) {
                  return <span key={page} className="px-2 text-slate-400">...</span>;
                }
                return null;
              })}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-5 py-2.5 rounded-xl bg-white border-2 border-slate-300 hover:border-blue-600 hover:text-blue-600 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-md"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Grid View Component
function GridView({ companies }) {
  const industryColors = {
    'Technology': 'bg-blue-100 text-blue-700 border-blue-200',
    'Finance': 'bg-green-100 text-green-700 border-green-200',
    'Healthcare': 'bg-red-100 text-red-700 border-red-200',
    'Energy': 'bg-yellow-100 text-yellow-700 border-yellow-200',
    'Retail': 'bg-purple-100 text-purple-700 border-purple-200',
    'Education': 'bg-indigo-100 text-indigo-700 border-indigo-200',
    'Automotive': 'bg-gray-100 text-gray-700 border-gray-200',
    'Entertainment': 'bg-pink-100 text-pink-700 border-pink-200',
    'Food & Beverage': 'bg-orange-100 text-orange-700 border-orange-200',
    'default': 'bg-slate-100 text-slate-700 border-slate-200'
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {companies.map((company, index) => {
        const colorClass = industryColors[company.industry] || industryColors.default;
        return (
          <div
            key={company.id}
            className="card-hover bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden group cursor-pointer transform hover:-translate-y-1 border border-slate-200"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="relative h-32 bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10"></div>
              <div className="absolute top-4 right-4">
                <span className={`inline-block px-4 py-1.5 ${colorClass} rounded-full text-xs font-semibold border`}>
                  {company.industry}
                </span>
              </div>
              <div className="absolute bottom-4 left-4">
                <div className="p-3 bg-white rounded-xl shadow-lg">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="p-6">
              <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                {company.name}
              </h3>

              <p className="text-slate-600 mb-4 line-clamp-2 text-sm">
                {company.description}
              </p>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="flex items-center gap-2 text-slate-700 bg-slate-50 p-2 rounded-lg">
                  <MapPin className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-xs truncate">{company.location}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 bg-slate-50 p-2 rounded-lg">
                  <Users className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span className="text-xs">{company.employees.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 bg-slate-50 p-2 rounded-lg">
                  <Calendar className="w-4 h-4 text-purple-500 flex-shrink-0" />
                  <span className="text-xs">{company.founded}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 bg-slate-50 p-2 rounded-lg">
                  <DollarSign className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                  <span className="text-xs font-semibold">{company.revenue}</span>
                </div>
              </div>

              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 bg-slate-900 text-white rounded-xl hover:bg-blue-600 transition-all font-medium shadow-lg hover:shadow-xl"
              >
                Visit Website
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Table View Component
function TableView({ companies }) {
  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-900 text-white">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold">Company</th>
              <th className="px-6 py-4 text-left text-sm font-semibold">Industry</th>
              <th className="px-6 py-4 text-left text-sm font-semibold">Location</th>
              <th className="px-6 py-4 text-left text-sm font-semibold">Employees</th>
              <th className="px-6 py-4 text-left text-sm font-semibold">Founded</th>
              <th className="px-6 py-4 text-left text-sm font-semibold">Revenue</th>
              <th className="px-6 py-4 text-left text-sm font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {companies.map((company, index) => (
              <tr
                key={company.id}
                className="hover:bg-slate-50 transition-colors"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Building2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800">{company.name}</div>
                      <div className="text-sm text-slate-600 line-clamp-1">{company.description}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold border border-blue-200">
                    {company.industry}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-700 text-sm">{company.location}</td>
                <td className="px-6 py-4 text-slate-700 text-sm font-medium">{company.employees.toLocaleString()}</td>
                <td className="px-6 py-4 text-slate-700 text-sm">{company.founded}</td>
                <td className="px-6 py-4 text-slate-900 font-bold text-sm">{company.revenue}</td>
                <td className="px-6 py-4">
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-blue-600 transition-all font-medium text-sm shadow-md hover:shadow-lg"
                  >
                    Visit
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
