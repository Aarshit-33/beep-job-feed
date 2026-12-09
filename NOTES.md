City aliases and duplicate keys were case-sensitive.
Experience parsing used the last number in a range and skipped eligible jobs.
The fixes normalize cities and duplicate keys and use the lowest experience value.
The fresher feed checks eligibility before removing duplicates.
Search keeps the newest eligible listing per duplicate key and serves JSON through Flask.
The mobile job board adds title search and city filters over the same cleaned feed.
The Pages build exports the Python feed as static JSON.
All starter files are included.
