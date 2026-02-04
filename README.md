# E-commerce-site

// Sync input with URL param if it changes externally
    useEffect(() => {
        const queryFromURL = searchParams.get('q') || '';
        if (queryFromURL !== searchInput) {
            setSearchInput(queryFromURL);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);