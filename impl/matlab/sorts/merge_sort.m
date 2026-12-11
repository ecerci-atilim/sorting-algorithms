function a = merge_sort(a)
%MERGE_SORT Top-down merge sort with one auxiliary buffer allocated once.
%   Ties take the left element first, so the sort is stable.
buf = zeros(size(a));
[a, buf] = sort_range(a, buf, 1, numel(a) + 1); %#ok<ASGLU>
end

function [a, buf] = sort_range(a, buf, lo, hi)
% Sorts a(lo:hi-1). Both arrays are passed in and returned under the same
% names, which lets MATLAB update them in place instead of copying per call.
if hi - lo < 2
    return
end
mid = lo + floor((hi - lo) / 2);
[a, buf] = sort_range(a, buf, lo, mid);
[a, buf] = sort_range(a, buf, mid, hi);
buf(lo:hi-1) = a(lo:hi-1);
i = lo;
j = mid;
for k = lo:hi-1
    if j >= hi || (i < mid && buf(i) <= buf(j))
        a(k) = buf(i);
        i = i + 1;
    else
        a(k) = buf(j);
        j = j + 1;
    end
end
end
