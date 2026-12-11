function a = cocktail_shaker_sort(a)
%COCKTAIL_SHAKER_SORT Bubble passes alternating forward and backward.
lo = 1;
hi = numel(a);
while lo < hi
    swapped = false;
    for j = lo:hi-1
        if a(j) > a(j+1)
            t = a(j);
            a(j) = a(j+1);
            a(j+1) = t;
            swapped = true;
        end
    end
    hi = hi - 1;
    if ~swapped
        break
    end
    swapped = false;
    for j = hi-1:-1:lo
        if a(j) > a(j+1)
            t = a(j);
            a(j) = a(j+1);
            a(j+1) = t;
            swapped = true;
        end
    end
    lo = lo + 1;
    if ~swapped
        break
    end
end
end
