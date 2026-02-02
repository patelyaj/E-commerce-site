import React, { useState, useEffect, useRef } from 'react';
import { Search, ShoppingCart, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios'; // Import axios for local suggestion fetching

function Navbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // Local state for search and suggestions
    const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    
    // Ref to handle clicking outside suggestions to close them
    const searchRef = useRef(null);

    // Sync input with URL param if it changes externally
    useEffect(() => {
        setSearchInput(searchParams.get('q') || '');
    }, [searchParams]);

    // Close suggestions when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // 1. Handle Input Change & Fetch Suggestions
    const handleSearchChange = async (e) => {
        const value = e.target.value;
        setSearchInput(value);

        if (value.trim().length > 0) {
            try {
                // Fetch suggestions directly (lightweight call)
                const response = await axios.get(`https://dummyjson.com/products/search?q=${value}&limit=5`);
                setSuggestions(response.data.products);
                setShowSuggestions(true);
            } catch (error) {
                console.error("Error fetching suggestions", error);
            }
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    // 2. Execute Search (Update URL)
    const executeSearch = (query) => {
        const newParams = new URLSearchParams(searchParams);
        if (query.trim()) {
            newParams.set('q', query);
        } else {
            newParams.delete('q');
        }
        setSearchParams(newParams);
        setShowSuggestions(false); // Hide suggestions after search
    };

    const handleSearchSubmit = (e) => {
        if (e.key === 'Enter') {
            executeSearch(searchInput);
        }
    };

    const handleButtonClick = () => {
        executeSearch(searchInput);
    };

    const handleSuggestionClick = (suggestionTitle) => {
        setSearchInput(suggestionTitle);
        executeSearch(suggestionTitle);
    };
    
    // Clear search helper
    const clearSearch = () => {
        setSearchInput('');
        setSuggestions([]);
        executeSearch(''); 
    };

    return (
        <div>
            <div className='w-full bg-gray-900 flex justify-between items-center flex-row py-3 text-white px-5'>

                <div className="logo text-xl font-bold cursor-pointer" onClick={() => {
                     setSearchParams(new URLSearchParams()); // Reset search on logo click
                     navigate("/");
                }}>
                    e-commerce
                </div>

                <div className="searchBar flex-grow max-w-2xl mx-5 relative" ref={searchRef}>
                    <div className="flex items-center bg-white rounded w-full">
                        <Search size={20} className="text-gray-400 ml-3" />
                        <input
                            type="text"
                            placeholder="Search products..."
                            className="bg-transparent border-none outline-none text-gray-900 ml-2 p-2 flex-grow placeholder-gray-400"
                            value={searchInput}
                            onChange={handleSearchChange}
                            onKeyDown={handleSearchSubmit}
                            onFocus={() => { if(suggestions.length > 0) setShowSuggestions(true); }}
                        />
                        
                        {/* Clear Button (only if input exists) */}
                        {searchInput && (
                            <button onClick={clearSearch} className="text-gray-400 hover:text-gray-600 mr-2">
                                <X size={18} />
                            </button>
                        )}

                        {/* Search Button */}
                        <button 
                            onClick={handleButtonClick}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-r font-medium transition-colors"
                        >
                            Search
                        </button>
                    </div>

                    {/* Suggestions Dropdown */}
                    {showSuggestions && suggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 bg-white shadow-xl rounded-b mt-1 z-50 overflow-hidden border border-gray-100">
                            {suggestions.map((product) => (
                                <div
                                    key={product.id}
                                    className="px-4 py-3 hover:bg-gray-50 text-gray-800 cursor-pointer border-b border-gray-50 last:border-none flex items-center justify-between group"
                                    onClick={() => handleSuggestionClick(product.title)}
                                >
                                    <span className="font-medium text-sm group-hover:text-indigo-600">{product.title}</span>
                                    <span className="text-xs text-gray-400">{product.category}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="cart">
                    <button className="relative p-2 hover:bg-gray-800 rounded-full transition-colors">
                        <ShoppingCart size={24} />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Navbar;