function a = quick_sort_3way(a)
%QUICK_SORT_3WAY Quick sort with Dijkstra's three-way (less, equal, greater)
%   partition around the middle element's value. Recurses into the smaller outer
%   part and loops on the larger.
a = quick_sort(a, 1, numel(a));
end

function a = quick_sort(a, lo, hi)
% Sorts a(lo:hi), inclusive.
while lo < hi
    pivot = a(lo + floor((hi - lo) / 2));
    lt = lo;
    i = lo;
    gt = hi;
    while i <= gt
        x = a(i);
        if x < pivot
            if lt ~= i
                t = a(lt);
                a(lt) = a(i);
                a(i) = t;
            end
            lt = lt + 1;
            i = i + 1;
        elseif x > pivot
            if i ~= gt
                t = a(i);
                a(i) = a(gt);
                a(gt) = t;
            end
            gt = gt - 1;
        else
            i = i + 1;
        end
    end
    % a(lo:lt-1) < pivot, a(lt:gt) == pivot, a(gt+1:hi) > pivot
    if lt - lo < hi - gt
        a = quick_sort(a, lo, lt - 1);
        lo = gt + 1;
    else
        a = quick_sort(a, gt + 1, hi);
        hi = lt - 1;
    end
end
end
