function a = binary_insertion_sort(a)
%BINARY_INSERTION_SORT Insertion sort that finds the insertion point by binary
%   search, then shifts the larger elements right one at a time.
for i = 2:numel(a)
    key = a(i);
    % First position in a(1:i-1) whose value is greater than key (i if none).
    lo = 1;
    hi = i;
    while lo < hi
        mid = lo + floor((hi - lo) / 2);
        if key < a(mid)
            hi = mid;
        else
            lo = mid + 1;
        end
    end
    for j = i:-1:lo+1
        a(j) = a(j-1);
    end
    a(lo) = key;
end
end
